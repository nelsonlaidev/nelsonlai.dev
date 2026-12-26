import en from '@messages/en.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }

import { LOCALE_LABELS } from '@/lib/locales'
import { SITE } from '@/lib/site'

import { COMMENT_SUBMIT_AND_VIEW_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'
import { toastTitle } from '../utils/toast'

test.use({ clipboard: 'granted' })

test.beforeEach(async ({ page }) => {
  await page.goto('/about')
  const banner = page.getByRole('banner')
  // The header enables settings after hydration, when the shortcut listener is installed.
  await expect(banner.getByRole('button', { name: en.common_labels_settings })).toBeEnabled()
  await banner.getByRole('button', { name: new RegExp(en.command_search) }).press('Control+k')
  await expect(page.getByRole('combobox', { name: en.command_search })).toBeFocused()
})

test('arrow keys move the active option and Enter navigates', async ({ page }) => {
  const input = page.getByRole('combobox', { name: en.command_search })
  const selected = page.getByRole('option', { selected: true })
  await expect(selected).toContainText(en.nav_home)
  await input.press('ArrowUp')
  await expect(selected).toHaveAccessibleName(`X · ${en.command_social}`)
  await input.press('ArrowDown')
  await input.press('ArrowDown')
  await expect(selected).toContainText(en.nav_projects)
  await input.press('Enter')
  await expect(page).toHaveURL('/projects')
  await expect(input).toBeHidden()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(en.nav_projects)
})

test('no matches can be cleared and Escape restores the launcher', async ({ page }) => {
  const input = page.getByRole('combobox', { name: en.command_search })
  await input.fill('nonexistent-command-159205')
  await expect(page.getByText(en.command_none)).toBeVisible()
  await expect(page.getByRole('option')).toHaveCount(0)
  await input.press('Enter')
  await expect(page).toHaveURL('/about')
  await page.getByRole('button', { name: en.command_clear }).click()
  await expect(input).toHaveValue('')
  await expect(input).toBeFocused()
  await expect(page.getByRole('option', { selected: true })).toContainText(en.nav_home)
  await input.press('Escape')
  await expect(page.getByRole('banner').getByRole('button', { name: new RegExp(en.command_search) })).toBeFocused()
})

test('article search and modified Enter open a separate tab', async ({ page, context }) => {
  const input = page.getByRole('combobox', { name: en.command_search })
  await input.fill('E2E Testing with Better Auth')
  await expect(page.getByRole('option', { selected: true })).toContainText('E2E Testing with Better Auth')
  const opened = context.waitForEvent('page')
  await input.press('Control+Enter')
  const tab = await opened
  await expect(tab).toHaveURL(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
  await expect(tab.getByRole('heading', { level: 1 })).toHaveText('E2E Testing with Better Auth')
  await expect(page).toHaveURL('/about')
  await expect(input).toBeHidden()
})

test('project results open a preview over the originating route', async ({ page }) => {
  await page.getByRole('combobox', { name: en.command_search }).fill('Scoutly')
  await page.getByRole('option', { name: /^Scoutly/ }).click()
  await expect(page).toHaveURL('/projects/scoutly')
  await expect(page.getByRole('dialog', { name: 'Scoutly' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL('/about')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('a translated gear alias opens the matching desk item', async ({ page }) => {
  const input = page.getByRole('combobox', { name: en.command_search })
  await input.fill('筆電')
  await expect(page.getByRole('option', { selected: true })).toContainText('MacBook')
  await input.press('Enter')
  await expect(page).toHaveURL('/uses#gear-laptop')
  await expect(page.locator('#gear-laptop')).toContainText('MacBook')
})

test('language backtracking keeps the search and switching keeps the current page', async ({ page }) => {
  const input = page.getByRole('combobox', { name: en.command_search })
  await input.fill('language')
  await input.press('Enter')
  await expect(input).toHaveAttribute('placeholder', en.nav_change_language)
  await input.press('Backspace')
  await expect(input).toHaveValue('language')
  await input.press('Enter')
  await page.getByRole('option', { name: new RegExp(LOCALE_LABELS['zh-TW']) }).click()
  await expect(page).toHaveURL('/zh-TW/about')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(zhTW.nav_about)
})

test('theme and settings actions share the same appearance choice', async ({ page }) => {
  const input = page.getByRole('combobox', { name: en.command_search })
  await input.fill('dark')
  await page.getByRole('option', { name: new RegExp(en.nav_theme) }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(input).toBeHidden()
  await page.keyboard.press('Control+k')
  await page.getByRole('option', { name: new RegExp(en.common_labels_settings) }).click()
  const panel = page.getByRole('dialog', { name: en.common_labels_settings })
  await expect(panel.getByRole('button', { name: en.theme_dark })).toHaveAttribute('aria-pressed', 'true')
  await expect(input).toBeHidden()
})

test('the sign-in action replaces the menu with provider choices', async ({ page }) => {
  await page.getByRole('option', { name: new RegExp(en.common_sign_in) }).click()
  await expect(page.getByRole('combobox', { name: en.command_search })).toBeHidden()
  const signIn = page.getByRole('dialog')
  await expect(signIn.getByRole('button', { name: /GitHub/ })).toBeVisible()
  await expect(signIn.getByRole('button', { name: /Google/ })).toBeVisible()
})

for (const [action, success, value] of [
  [en.command_email, en.command_email_copied, SITE.email],
  [en.command_link, en.studio_copied, undefined],
] as const) {
  test(`${action} copies the right value and closes the menu`, async ({ page }) => {
    const expected = value ?? page.url()
    await page.getByRole('option', { name: new RegExp(action) }).click()
    await expect(toastTitle(page, 'success', success)).toBeVisible()
    await expect(page.getByRole('combobox', { name: en.command_search })).toBeHidden()
    expect(await page.evaluate(async () => navigator.clipboard.readText())).toBe(expected)
  })
}
