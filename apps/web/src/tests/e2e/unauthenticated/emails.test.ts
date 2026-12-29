import en from '@messages/en.json' with { type: 'json' }

import { LOCALE_LABELS } from '@/lib/locales'

import { expect, test } from '../fixtures/test'
import { toastTitle } from '../utils/toast'

test.use({ clipboard: 'granted' })

test('reply preview is sandboxed and clicking notification links stays within the preview', async ({
  page,
  context,
}) => {
  await page.goto('/emails')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  const frame = page.locator('iframe')
  await expect(frame).toHaveAttribute('sandbox', 'allow-same-origin')
  await expect(frame).toHaveAttribute('title', /Alex Rivera replied/)
  await expect(frame).toHaveCSS('width', '600px')
  const preview = page.frameLocator('iframe')
  await expect(preview.locator('html')).toHaveAttribute('lang', 'en')
  const link = preview.getByRole('link', { name: 'Stop emails about replies to this comment' })
  await link.click()
  await expect(page.locator('[data-slot="toast"]')).toContainText(
    `${en.email_preview} · Stop emails about replies to this comment`,
  )
  await expect(page).toHaveURL('/emails')
  expect(context.pages()).toHaveLength(1)
  await expect(link).toBeVisible()
})

test('comment, locale, length, images and viewport are restored from a shared preview link', async ({
  page,
  context,
}) => {
  await page.goto('/emails')
  await page.getByRole('button', { name: en.email_new_comment }).click()
  const frame = page.frameLocator('iframe')
  await expect(frame.locator('body')).toContainText('Mira Chen')
  await expect(frame.getByRole('link', { name: 'Stop emails about replies to this comment' })).toHaveCount(0)
  await page.getByRole('combobox', { name: en.email_language }).click()
  await page.getByRole('option', { name: LOCALE_LABELS['zh-TW'], exact: true }).click()
  await expect(frame.locator('html')).toHaveAttribute('lang', 'zh-TW')
  const extraParagraph = frame.getByRole('paragraph').filter({ hasText: '我有幾個測試會更新同一份個人資料' })
  await expect(extraParagraph).toHaveCount(0)
  await page.getByRole('button', { name: en.email_long }).click()
  await expect(extraParagraph).toBeVisible()
  await page.getByRole('switch', { name: en.email_images }).click()
  await page.getByRole('button', { name: en.email_mobile }).click()
  await page.getByRole('button', { name: en.theme_dark }).click()
  await expect(page.locator('main')).toHaveAttribute('data-paper', 'dark')
  await expect(page.locator('iframe')).toHaveCSS('width', '390px')
  await page.getByRole('button', { name: en.blog_comments_copy_link }).click()
  await expect(toastTitle(page, 'success', en.email_copied)).toBeVisible()
  const copied = await page.evaluate(async () => navigator.clipboard.readText())
  expect(copied).toBe(page.url())
  expect(Object.fromEntries(new URL(copied).searchParams)).toEqual({
    template: 'comment',
    locale: 'zh-TW',
    length: 'long',
    images: 'off',
    size: 'mobile',
    theme: 'dark',
  })
  const other = await context.newPage()
  await other.goto(copied)
  await expect(other.getByRole('button', { name: en.email_new_comment })).toHaveAttribute('aria-pressed', 'true')
  await expect(other.getByRole('switch', { name: en.email_images })).not.toBeChecked()
  await expect(other.frameLocator('iframe').locator('html')).toHaveAttribute('lang', 'zh-TW')
  await expect(other.frameLocator('iframe').locator('img:visible')).toHaveCount(0)
  await expect(other.frameLocator('iframe').getByRole('link', { name: '查看留言' })).toBeVisible()
  await expect(other.locator('iframe')).toHaveCSS('width', '390px')
  await expect(other.locator('main')).toHaveAttribute('data-paper', 'dark')
})

test('invalid preview options fall back to defaults and the next edit removes them', async ({ page }) => {
  await page.goto('/emails?template=invalid&locale=invalid&length=invalid&size=invalid&theme=invalid&images=invalid')
  await expect(page.getByRole('button', { name: en.email_new_reply })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: en.email_short })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: en.email_desktop })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('switch', { name: en.email_images })).toBeChecked()
  await expect(page.frameLocator('iframe').locator('html')).toHaveAttribute('lang', 'en')
  await page.getByRole('button', { name: en.theme_dark }).click()
  await expect(page).toHaveURL('/emails?theme=dark')
  await page.getByRole('button', { name: en.theme_light }).click()
  await expect(page).toHaveURL('/emails')
})

test('preview settings move out of the dialog on desktop without losing edits', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/emails')
  await page.getByRole('button', { name: en.email_settings, exact: true }).click()
  const dialog = page.getByRole('dialog', { name: en.email_settings })
  await dialog.getByRole('switch', { name: en.email_images }).click()
  await expect(dialog.getByRole('switch')).not.toBeChecked()
  await page.setViewportSize({ width: 1200, height: 850 })
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('complementary').getByRole('switch')).not.toBeChecked()
  await page.getByRole('switch', { name: en.email_images }).click()
  await expect(page.frameLocator('iframe').locator('img:visible').first()).toBeVisible()
})

test('template rendering can recover from a failed server request', async ({ page }) => {
  await page.goto('/emails')
  await page.route('**/_serverFn/**', async (route) => route.fulfill({ status: 503, body: 'Unavailable' }))
  await page.getByRole('button', { name: en.email_new_comment }).click()
  await expect(page.getByText(en.email_failed)).toBeVisible()
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.unroute('**/_serverFn/**')
  await page.getByRole('button', { name: en.common_retry }).click()
  await expect(page.frameLocator('iframe').locator('body')).toContainText('Mira Chen')
  await expect(page.getByText(en.email_failed)).toBeHidden()
})
