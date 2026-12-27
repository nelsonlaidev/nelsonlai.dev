import type { Locator, Page } from '@playwright/test'

import en from '@messages/en.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }
import { sessions } from '@nelsonlaidev/db/schema/auth'
import { eq } from 'drizzle-orm'

import { db } from '@/lib/db'

import { expect, test } from '../fixtures/test'
import { a11y } from '../utils/a11y'
import { createSessionCookie } from '../utils/auth'
import { toastTitle } from '../utils/toast'

async function expectSuccessToastAfterReload(page: Page, button: Locator, title: string) {
  await Promise.all([page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()), button.click()])
  await page.waitForLoadState('domcontentloaded')
  await expect(toastTitle(page, 'success', title)).toBeVisible()
}

test.use({ storageState: { cookies: [], origins: [] } })

test.describe('session lifecycle', () => {
  test('keyboard focus stays in the session dialog when tabbing past either end', async ({ page, isolatedSession }) => {
    await page.goto('/account/sessions')
    const dialog = page.getByRole('dialog')
    const close = dialog.getByRole('button', { name: en.common_labels_close })
    const revoke = dialog.getByRole('button', { name: en.account_revoke_session, exact: true })
    await expect(revoke).toHaveCount(2)
    await close.press('Shift+Tab')
    await expect(revoke.last()).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(close).toBeFocused()
    expect(await db.query.sessions.findFirst({ where: { token: isolatedSession.otherToken } })).toBeDefined()
  })

  for (const { label, userAgent } of [
    { label: 'missing', userAgent: null },
    { label: 'empty', userAgent: '' },
  ]) {
    test(`renders and revokes a session with ${label} User-Agent metadata`, async ({ page, isolatedSession }) => {
      await db.update(sessions).set({ userAgent }).where(eq(sessions.token, isolatedSession.otherToken))

      await page.goto('/account/sessions')
      const dialog = page.getByRole('dialog')
      const revokeButtons = page.getByRole('button', { name: en.account_revoke_session, exact: true })
      const sessionCards = dialog.locator('[data-slot="card"]').filter({ has: revokeButtons })
      await expect(revokeButtons).toHaveCount(2)
      // Audit the loaded cards after the dialog's entrance animation settles.
      await expect(dialog).toHaveCSS('opacity', '1')
      await a11y({ page })

      const unknownSession = sessionCards.filter({ hasNot: page.getByText(en.account_this_device, { exact: true }) })

      // Browser, operating system, and IP address are all unknown for this session.
      await expect(unknownSession.getByText(en.common_unknown, { exact: true })).toHaveCount(3)
      await expect(sessionCards.getByText(en.account_this_device, { exact: true })).toBeVisible()

      await unknownSession.getByRole('button', { name: en.account_revoke_session, exact: true }).click()

      await expect(revokeButtons).toHaveCount(1)
      await expect(sessionCards.getByText(en.account_this_device, { exact: true })).toBeVisible()
      await expect(page).toHaveURL('/account/sessions')
      expect(await db.query.sessions.findFirst({ where: { token: isolatedSession.otherToken } })).toBeUndefined()
    })
  }

  for (const failure of ['returned', 'network']) {
    test.describe(`sign-out with a ${failure} failure`, () => {
      const denied = 'Session update denied'

      test.beforeEach(async ({ page }) => {
        await page.route('**/api/auth/sign-out', async (route) =>
          failure === 'network'
            ? route.abort('failed')
            : route.fulfill({ status: 403, json: { code: 'FORBIDDEN', message: denied } }),
        )
      })

      test('shows the sign-out error toast', async ({ page, isolatedSession }) => {
        await page.goto('/guestbook')
        await page.getByRole('button', { name: en.common_labels_account }).first().click()
        await page.getByRole('menuitem', { name: en.common_sign_out, exact: true }).click()
        await expect(toastTitle(page, 'error', failure === 'network' ? en.error_sign_out_failed : denied)).toBeVisible()
        expect(await db.query.sessions.findFirst({ where: { token: isolatedSession.token } })).toBeDefined()
      })

      test('shows the current-session revocation error toast', async ({ page, isolatedSession }) => {
        await page.goto('/account/sessions')
        const current = page
          .locator('[data-slot="card"]')
          .filter({ has: page.getByText(en.account_this_device, { exact: true }) })
        await current.getByRole('button', { name: en.account_revoke_session }).click()
        await expect(toastTitle(page, 'error', en.error_something_went_wrong)).toBeVisible()
        expect(await db.query.sessions.findFirst({ where: { token: isolatedSession.token } })).toBeDefined()
      })
    })
  }

  for (const { prefix, messages } of [
    { prefix: '', messages: en },
    { prefix: '/zh-TW', messages: zhTW },
  ]) {
    test(`signs out from ${prefix || '/'} and loses access to protected pages and RPCs`, async ({
      page,
      isolatedSession,
    }) => {
      await page.goto(`${prefix}/guestbook`)
      await expect(page.getByRole('textbox')).toBeVisible()

      await page.getByRole('button', { name: messages.common_labels_account }).first().click()
      await expectSuccessToastAfterReload(
        page,
        page.getByRole('menuitem', { name: messages.common_sign_out, exact: true }),
        messages.success_signed_out,
      )

      await expect(page.getByRole('textbox')).toBeEditable()
      await expect(
        page.getByRole('main').getByRole('button', { name: messages.common_sign_in, exact: true }),
      ).toBeVisible()
      expect(await db.query.sessions.findFirst({ where: { token: isolatedSession.token } })).toBeUndefined()

      await page.goto(`${prefix}/account/settings`)
      await expect(page).toHaveURL(prefix || '/')

      const response = await page.request.post('/api/rpc/notifications/getEmailPreferences', { data: { json: {} } })
      expect(response.status()).toBe(401)
      expect(await response.json()).toMatchObject({ json: { code: 'UNAUTHORIZED' } })
    })
  }

  test('revokes the current session and rejects its token afterward', async ({ page, isolatedSession }) => {
    await page.goto('/account/sessions')

    const currentSession = page
      .locator('[data-slot="card"]')
      .filter({ has: page.getByText(en.account_this_device, { exact: true }) })
    await expectSuccessToastAfterReload(
      page,
      currentSession.getByRole('button', { name: en.account_revoke_session, exact: true }),
      en.success_session_revoked,
    )

    await expect(page).toHaveURL('/')
    expect(await db.query.sessions.findFirst({ where: { token: isolatedSession.token } })).toBeUndefined()

    await page.context().addCookies([createSessionCookie(isolatedSession.token, isolatedSession.expiresAt)])
    await page.goto('/account/sessions')
    await expect(page).toHaveURL('/')

    const response = await page.request.post('/api/rpc/account/listSessions', { data: { json: {} } })
    expect(response.status()).toBe(401)
  })

  test('revokes another session while keeping the current session signed in', async ({
    page,
    browser,
    isolatedSession,
    extraHTTPHeaders,
    baseURL,
  }) => {
    const otherContext = await browser.newContext({
      baseURL,
      extraHTTPHeaders,
      storageState: {
        cookies: [createSessionCookie(isolatedSession.otherToken, isolatedSession.expiresAt)],
        origins: [],
      },
    })

    try {
      const before = await otherContext.request.get('/api/auth/get-session')
      expect(await before.json()).toMatchObject({ user: { id: isolatedSession.userId } })

      await page.goto('/account/sessions')
      const revokeButtons = page.getByRole('button', { name: en.account_revoke_session, exact: true })
      const sessionCards = page.locator('[data-slot="card"]').filter({ has: revokeButtons })
      await expect(revokeButtons).toHaveCount(2)
      await revokeButtons.nth(1).click()
      await expect(toastTitle(page, 'success', en.success_session_revoked)).toBeVisible()

      await expect(revokeButtons).toHaveCount(1)
      await expect(sessionCards.getByText(en.account_this_device, { exact: true })).toBeVisible()
      await expect(page).toHaveURL('/account/sessions')

      const current = await page.request.get('/api/auth/get-session')
      expect(await current.json()).toMatchObject({ user: { id: isolatedSession.userId } })

      const revoked = await otherContext.request.post('/api/rpc/account/listSessions', { data: { json: {} } })
      expect(revoked.status()).toBe(401)
      expect(await db.query.sessions.findFirst({ where: { token: isolatedSession.otherToken } })).toBeUndefined()
    } finally {
      await otherContext.close()
    }
  })
})

test('an expired session loses access on reload and can start signing in again', async ({ page, isolatedSession }) => {
  await page.goto('/account/sessions')
  await expect(page.getByText(en.account_this_device, { exact: true })).toBeVisible()
  await db
    .update(sessions)
    .set({ expiresAt: new Date(Date.now() - 60_000) })
    .where(eq(sessions.token, isolatedSession.token))
  await page.reload()
  await expect(page).toHaveURL('/')
  await page.locator('header').getByRole('button', { name: en.common_sign_in, exact: true }).click()
  await expect(page.getByRole('dialog').getByRole('button', { name: /GitHub/ })).toBeVisible()
  const response = await page.request.post('/api/rpc/account/listSessions', { data: { json: {} } })
  expect(response.status()).toBe(401)
})
