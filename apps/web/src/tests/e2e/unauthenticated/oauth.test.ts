import en from '@messages/en.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }
import { users } from '@nelsonlaidev/db/schema/auth'
import { createId } from '@paralleldrive/cuid2'
import { eq } from 'drizzle-orm'

import { db } from '@/lib/db'

import { expect, test as base } from '../fixtures/test'

const test = base.extend<{ identity: string; outcome: 'approved' | 'denied' | 'invalid grant' }>({
  outcome: 'approved',
  identity: async ({}, provide) => {
    const code = `reader-${createId()}`
    try {
      await provide(code)
    } finally {
      await db.delete(users).where(eq(users.email, `${code}@example.invalid`))
    }
  },
})

for (const { provider, endpoint, label } of [
  { provider: 'github', endpoint: 'https://github.com/login/oauth/authorize', label: 'GitHub' },
  { provider: 'google', endpoint: 'https://accounts.google.com/o/oauth2/v2/auth', label: 'Google' },
]) {
  test.describe(label, () => {
    test.beforeEach(async ({ page, baseURL, identity, outcome }) => {
      await page.route(`${endpoint}**`, async (route) => {
        const query = new URL(route.request().url()).searchParams
        const callback = new URL(`/api/auth/callback/${provider}`, baseURL)
        expect(query.get('redirect_uri')).toBe(callback.href)
        expect(query.get('client_id')).toBe(`playwright-${provider}`)
        expect(query.get('state')).toBeTruthy()
        expect(query.get('code_challenge_method')).toBe('S256')
        callback.searchParams.set('state', query.get('state') ?? '')
        if (outcome === 'denied') callback.searchParams.set('error', 'access_denied')
        else callback.searchParams.set('code', outcome === 'approved' ? identity : 'rejected')
        // WebKit cannot fulfill a redirected request with a synthetic 302.
        await route.fulfill({
          contentType: 'text/html',
          body: `<a href="${callback.href.replaceAll('&', '&amp;')}">Return to site</a>`,
        })
      })
    })

    test('creates a session and returns to the localized guestbook', async ({ page, identity }) => {
      await page.goto('/zh-TW/guestbook')
      await page.getByRole('main').getByRole('button', { name: zhTW.common_sign_in, exact: true }).click()
      await page
        .getByRole('dialog')
        .getByRole('button', { name: new RegExp(label) })
        .click()
      await page.getByRole('link', { name: 'Return to site' }).click()
      await expect(page.getByRole('button', { name: zhTW.common_labels_account }).first()).toBeVisible()
      await expect(page).toHaveURL('/zh-TW/guestbook')
      await page.reload()
      const response = await page.request.get('/api/auth/get-session')
      expect(await response.json()).toMatchObject({
        user: {
          name: 'Test Reader',
          email: `${identity}@example.invalid`,
          emailVerified: true,
          lastLoginMethod: provider,
        },
      })
      await page.goto('/zh-TW/account')
      await expect(page.getByRole('textbox', { name: zhTW.account_display_name })).toHaveValue('Test Reader')
    })

    test('saves the selected avatar through the callback and reuses the account on return', async ({
      page,
      context,
      identity,
    }) => {
      const email = `${identity}@example.invalid`
      const signIn = page.getByRole('main').getByRole('button', { name: en.common_sign_in, exact: true })
      const providerButton = page.getByRole('dialog').getByRole('button', { name: new RegExp(label) })
      await page.goto('/guestbook')
      await signIn.click()
      await page.getByRole('button', { name: en.account_update_avatar }).click()
      await page.getByRole('button', { name: en.account_more }).click()
      const avatar = page.getByRole('group', { name: en.account_avatar }).getByRole('button').first()
      const avatarLabel = await avatar.getAttribute('aria-label')
      const seed = Number(avatarLabel?.slice(-4)) - 1
      await avatar.click()
      await page.getByRole('button', { name: en.common_save }).click()
      await providerButton.click()
      await page.getByRole('link', { name: 'Return to site' }).click()
      await expect.poll(async () => db.query.users.findFirst({ where: { email } })).toMatchObject({ avatarSeed: seed })
      const saved = await db.query.users.findFirst({ where: { email } })
      expect(await page.evaluate(() => sessionStorage.getItem('pending-avatar'))).toBeNull()

      await context.clearCookies()
      await page.reload()
      await signIn.click()
      await providerButton.click()
      await page.getByRole('link', { name: 'Return to site' }).click()
      await expect(page.getByRole('button', { name: en.common_labels_account }).first()).toBeVisible()
      const session = await page.request.get('/api/auth/get-session')
      expect(await session.json()).toMatchObject({ user: { id: saved?.id, avatarSeed: seed } })
    })

    for (const outcome of ['denied', 'invalid grant'] as const) {
      test.describe(outcome, () => {
        test.use({ outcome })

        test('returns an error without signing the visitor in', async ({ page, identity }) => {
          await page.goto('/guestbook')
          await page.getByRole('main').getByRole('button', { name: en.common_sign_in, exact: true }).click()
          await page
            .getByRole('dialog')
            .getByRole('button', { name: new RegExp(label) })
            .click()
          await page.getByRole('link', { name: 'Return to site' }).click()
          await expect(page).toHaveURL(`/?error=${outcome === 'denied' ? 'access_denied' : 'invalid_code'}`)
          const session = await page.request.get('/api/auth/get-session')
          expect(await session.json()).toBeNull()
          expect(await db.query.users.findFirst({ where: { email: `${identity}@example.invalid` } })).toBeUndefined()
          await page.goto('/account')
          await expect(page).toHaveURL('/')
        })
      })
    }
  })
}
