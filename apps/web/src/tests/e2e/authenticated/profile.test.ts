import type { Page, Route } from '@playwright/test'

import en from '@messages/en.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }
import { DISPLAY_NAME_MAX_LENGTH } from '@nelsonlaidev/auth/schema'
import { users } from '@nelsonlaidev/db/schema/auth'
import { eq } from 'drizzle-orm'

import { db } from '@/lib/db'
import { LOCALE_LABELS } from '@/lib/locales'

import { TEST_UNIQUE_ID } from '../fixtures/auth'
import { expect, test } from '../fixtures/test'
import { rejectRpc } from '../utils/rpc'
import { toastTitle } from '../utils/toast'

async function chooseAvatar(page: Page) {
  await page.goto('/account')
  await page.getByRole('button', { name: en.account_update_avatar }).click()
  await page.getByRole('button', { name: en.account_more }).click()
  await page.getByRole('group', { name: en.account_avatar }).getByRole('button').first().click()
  await page.getByRole('button', { name: en.common_save }).click()
}

async function avatarSeed() {
  const member = await db.query.users.findFirst({ where: { id: TEST_UNIQUE_ID } })
  if (!member) throw new Error('Missing test member')

  return member.avatarSeed
}

test.describe('profile toasts', () => {
  test('blank and unchanged names cannot be submitted and display names honor the length limit', async ({ page }) => {
    await page.goto('/account')
    const name = page.getByRole('textbox', { name: en.account_display_name })
    const save = page.getByRole('button', { name: en.common_save, exact: true })
    await expect(save).toBeDisabled()
    const previous = await name.inputValue()
    await name.fill('   ')
    await expect(save).toBeDisabled()
    await name.fill(` ${previous} `)
    await expect(save).toBeDisabled()
    await name.fill('x'.repeat(DISPLAY_NAME_MAX_LENGTH + 1))
    await expect(name).toHaveValue('x'.repeat(DISPLAY_NAME_MAX_LENGTH))
    await expect(save).toBeEnabled()
    await page.reload()
    await expect(name).toHaveValue(previous)
  })

  test('name updates are trimmed and cannot be submitted twice while saving', async ({ page }) => {
    const pending = Promise.withResolvers<Route>()
    await page.route('**/api/rpc/account/updateName', (route) => {
      pending.resolve(route)
    })
    await page.goto('/account')
    const name = page.getByRole('textbox', { name: en.account_display_name })
    const previous = await name.inputValue()
    const save = page.getByRole('button', { name: en.common_save, exact: true })
    try {
      await name.fill('   Test writer   ')
      await name.press('Enter')
      const request = await pending.promise
      await expect(save).toBeDisabled()
      await expect(name).not.toBeEditable()
      await page.getByRole('button', { name: en.account_reading, exact: true }).click()
      await page.getByRole('button', { name: en.account_profile, exact: true }).click()
      await expect(name).not.toBeEditable()
      await expect(save).toBeDisabled()
      await request.continue()
      await expect(toastTitle(page, 'success', en.success_name_updated)).toBeVisible()
      await expect(name).toHaveValue('Test writer')
      await page.reload()
      await expect(name).toHaveValue('Test writer')
      await expect(save).toBeDisabled()
    } finally {
      await db.update(users).set({ name: previous }).where(eq(users.id, TEST_UNIQUE_ID))
    }
  })

  test('retrying a failed session refresh does not repeat the name update', async ({ page }) => {
    await page.goto('/account')
    const name = page.getByRole('textbox', { name: en.account_display_name })
    const previous = await name.inputValue()
    let writes = 0
    await page.route('**/api/rpc/account/updateName', async (route) => {
      writes += 1
      await route.continue()
    })
    await page.route('**/api/auth/get-session**', async (route) => {
      await route.fulfill({ status: 503, json: { message: 'Unavailable' } })
    })
    try {
      await name.fill('Retry Reader')
      await name.press('Enter')
      const warning = page
        .locator('[data-slot="toast"][data-type="warning"]')
        .filter({ hasText: en.error_profile_refresh })
      await expect(warning).toBeVisible()
      await expect(toastTitle(page, 'success', en.success_name_updated)).toHaveCount(0)
      await page.unroute('**/api/auth/get-session**')
      await warning.getByRole('button', { name: en.common_retry }).click()
      await expect(toastTitle(page, 'success', en.success_name_updated)).toBeVisible()
      await expect(page.getByRole('dialog').getByRole('strong').filter({ hasText: 'Retry Reader' })).toBeVisible()
      expect(writes).toBe(1)
    } finally {
      await db.update(users).set({ name: previous }).where(eq(users.id, TEST_UNIQUE_ID))
    }
  })

  test('shows a success toast after saving the display name', async ({ page }) => {
    await page.goto('/account')
    const input = page.getByRole('textbox', { name: en.account_display_name })
    const previous = await input.inputValue()
    try {
      await input.fill('Updated Reader')
      await page.getByRole('button', { name: en.common_save }).click()
      await expect(toastTitle(page, 'success', en.success_name_updated)).toBeVisible()
      await expect(page.getByRole('dialog').getByRole('strong').filter({ hasText: 'Updated Reader' })).toBeVisible()
    } finally {
      await db.update(users).set({ name: previous }).where(eq(users.id, TEST_UNIQUE_ID))
    }
  })

  for (const [code, title] of [
    ['INTERNAL_SERVER_ERROR', en.error_update_name_failed],
    ['TOO_MANY_REQUESTS', en.error_too_many_requests],
  ] as const) {
    test(`shows a toast when editing the display name returns ${code}`, async ({ page }) => {
      await rejectRpc(page, 'account/updateName', code)
      await page.goto('/account')
      await page.getByRole('textbox', { name: en.account_display_name }).fill('Updated Reader')
      await page.getByRole('button', { name: en.common_save }).click()
      await expect(toastTitle(page, 'error', title)).toBeVisible()
    })
  }

  test('persists the new avatar after saving', async ({ page }) => {
    const previous = await avatarSeed()
    const pending = Promise.withResolvers<Route>()
    await page.route('**/api/rpc/account/updateAvatar', (route) => {
      pending.resolve(route)
    })
    try {
      await chooseAvatar(page)
      const request = await pending.promise
      await expect(page.getByRole('group', { name: en.account_avatar }).getByRole('button').first()).toBeDisabled()
      await expect(page.getByRole('button', { name: en.account_more })).toBeDisabled()
      await request.continue()
      await expect(toastTitle(page, 'success', en.success_avatar_updated)).toBeVisible()

      const saved = await avatarSeed()
      expect(saved).toEqual(expect.any(Number))
      expect(saved).not.toBe(previous)
    } finally {
      await db.update(users).set({ avatarSeed: previous }).where(eq(users.id, TEST_UNIQUE_ID))
    }
  })

  for (const [code, title] of [
    ['INTERNAL_SERVER_ERROR', en.error_update_avatar_failed],
    ['TOO_MANY_REQUESTS', en.error_too_many_requests],
  ] as const) {
    test(`saving an avatar reports ${code}`, async ({ page }) => {
      const previous = await avatarSeed()
      await rejectRpc(page, 'account/updateAvatar', code)
      await chooseAvatar(page)
      await expect(toastTitle(page, 'error', title)).toBeVisible()

      const saved = await avatarSeed()
      expect(saved).toBe(previous)
    })
  }

  test('preserves the profile draft across a language change', async ({ page }) => {
    await page.goto('/account')
    await page.getByRole('textbox', { name: en.account_display_name }).fill('Unsaved reader')
    await page.getByRole('button', { name: en.account_general, exact: true }).click()
    await page.getByRole('combobox', { name: en.nav_change_language }).click()
    await page.getByRole('option', { name: LOCALE_LABELS['zh-TW'], exact: true }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW')
    await page.getByRole('button', { name: zhTW.account_profile, exact: true }).click()
    await expect(page.getByRole('textbox', { name: zhTW.account_display_name })).toHaveValue('Unsaved reader')
  })

  for (const exit of ['Escape', 'Close', 'Backdrop'] as const) {
    test(`discards an avatar selection on ${exit} before saving`, async ({ page }) => {
      await page.goto('/account')
      const writes: string[] = []
      await page.route('**/api/rpc/account/updateAvatar', async (route) => {
        writes.push(route.request().url())
        await route.abort()
      })

      await page.getByRole('button', { name: en.account_update_avatar }).click()
      await page.getByRole('button', { name: en.account_more }).click()
      await page.getByRole('group', { name: en.account_avatar }).getByRole('button').first().click()

      const dismiss = {
        Escape: async () => page.keyboard.press('Escape'),
        Close: async () => page.locator('[data-picker]').getByRole('button', { name: en.common_labels_close }).click(),
        Backdrop: async () => page.mouse.click(5, 5),
      }
      await dismiss[exit]()

      await expect(page.locator('[data-picker]')).toBeHidden()
      await expect(page.getByRole('button', { name: en.account_update_avatar })).toBeVisible()
      expect(writes).toHaveLength(0)
    })
  }
})
