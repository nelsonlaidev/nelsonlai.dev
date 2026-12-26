import en from '@messages/en.json' with { type: 'json' }

import { COMMENT_SUBMIT_AND_VIEW_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'

const article = `/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`

test('the header switches themes across routes and restores the choice on reload', async ({ page }) => {
  await page.goto('/')
  const root = page.locator('html')
  const toggle = page.getByRole('banner').getByRole('button', { name: en.nav_theme })
  await expect(root).toHaveAttribute('data-theme', 'light')
  await toggle.click()
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('banner').getByRole('link', { name: en.nav_blog }).click()
  await expect(page).toHaveURL('/blog')
  await page.reload()
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await toggle.click()
  await expect(root).toHaveAttribute('data-theme', 'light')
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light')
})

test('system appearance tracks OS changes until an explicit preference overrides it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/about')
  await page.getByRole('banner').getByRole('button', { name: en.common_labels_settings }).click()
  const root = page.locator('html')
  const settings = page.getByRole('dialog', { name: en.common_labels_settings })
  const system = settings.getByRole('button', { name: en.theme_system })
  await system.click()
  await expect(system).toHaveAttribute('aria-pressed', 'true')
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(root).toHaveAttribute('data-theme', 'light')
  await settings.getByRole('button', { name: en.theme_light }).click()
  await expect(system).toHaveAttribute('aria-pressed', 'false')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(root).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(root).toHaveAttribute('data-theme', 'light')
})

test('appearance changes sync with an already open settings window', async ({ context, page }) => {
  const other = await context.newPage()
  await other.goto('/projects')
  await other.getByRole('banner').getByRole('button', { name: en.common_labels_settings }).click()
  await page.goto('/blog')
  await page.getByRole('banner').getByRole('button', { name: en.nav_theme }).click()
  await expect(other.getByRole('button', { name: en.theme_dark })).toHaveAttribute('aria-pressed', 'true')
  await expect(other.locator('html')).toHaveAttribute('data-theme', 'dark')
  await other.getByRole('button', { name: en.theme_light }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('invalid saved preferences fall back to readable defaults', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'invalid')
    localStorage.setItem('nl.reader', '{invalid')
  })
  await page.goto(article)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('#post-body .prose')).toHaveCSS('font-size', '18px')
  await expect(page.locator('#reader-grid')).toHaveCSS('--measure', '45rem')
})

test('preferences work for the current page when persistent storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      get() {
        throw new DOMException('Storage disabled', 'SecurityError')
      },
    })
  })
  await page.goto(article)
  await page.getByRole('banner').getByRole('button', { name: en.nav_theme }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.locator('#reader-rail').getByRole('button', { name: /^Aa/ }).click()
  await page.getByRole('button', { name: en.blog_wide }).click()
  await expect(page.locator('#reader-grid')).toHaveCSS('--measure', '51rem')
})

test('reading settings update the live sample and an article in another tab', async ({ page, context }) => {
  const other = await context.newPage()
  await other.goto(article)
  const prose = other.locator('#post-body .prose')
  await expect(prose).toHaveCSS('font-size', '18px')
  await page.goto('/blog')
  await page.getByRole('banner').getByRole('button', { name: en.common_labels_settings }).click()
  await page.getByRole('button', { name: en.account_reading, exact: true }).click()
  await page.getByRole('button', { name: `${en.blog_text_size} +` }).click()
  await page.getByRole('button', { name: en.blog_narrow }).click()
  await expect(page.getByText(en.account_sample)).toHaveCSS('font-size', '19px')
  await expect(prose).toHaveCSS('font-size', '19px')
  await expect(other.locator('#reader-grid')).toHaveCSS('--measure', '39rem')
  await other.reload()
  await expect(prose).toHaveCSS('font-size', '19px')
  await page.getByRole('button', { name: en.common_reset }).click()
  await expect(prose).toHaveCSS('font-size', '18px')
  await expect(other.locator('#reader-grid')).toHaveCSS('--measure', '45rem')
})

test.describe('article preferences', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(article)
    await page.locator('#reader-rail').getByRole('button', { name: /^Aa/ }).click()
    await expect(page.locator('#reader-panel')).toBeVisible()
  })

  for (const [sign, opposite, size] of [
    ['+', '−', 22],
    ['−', '+', 16],
  ] as const) {
    test(`text size stops at ${size}px and hands keyboard focus to the opposite control`, async ({ page }) => {
      const button = page.getByRole('button', { name: `${en.blog_text_size} ${sign}` })
      for (let i = 0; i < Math.abs(size - 18); i++) {
        // Each key press changes the size and may transfer focus at the limit.
        // oxlint-disable-next-line no-await-in-loop
        await button.press('Enter')
      }
      await expect(button).toBeDisabled()
      await expect(page.getByRole('button', { name: `${en.blog_text_size} ${opposite}` })).toBeFocused()
      await expect(page.locator('#post-body .prose')).toHaveCSS('font-size', `${size}px`)
      await page.keyboard.press('Escape')
      await expect(page.locator('#reader-panel')).toBeHidden()
      await page.reload()
      await expect(page.locator('#post-body .prose')).toHaveCSS('font-size', `${size}px`)
    })
  }

  test('changing column width reflows the article and reset restores both values', async ({ page }) => {
    const grid = page.locator('#reader-grid')
    const narrow = page.getByRole('button', { name: en.blog_narrow })
    await narrow.click()
    await expect(grid).toHaveCSS('--measure', '39rem')
    const prose = page.locator('#post-body .prose')
    const width = await prose.evaluate((element) => element.clientWidth)
    await page.getByRole('button', { name: en.blog_wide }).click()
    await expect(narrow).toHaveAttribute('aria-pressed', 'false')
    await expect(grid).toHaveAttribute('data-wide', 'true')
    await expect.poll(async () => prose.evaluate((element) => element.clientWidth)).toBeGreaterThan(width)
    await page.getByRole('button', { name: `${en.blog_text_size} −` }).click()
    await page.getByRole('button', { name: en.common_reset }).click()
    await expect(grid).toHaveCSS('--measure', '45rem')
    await expect(prose).toHaveCSS('font-size', '18px')
    await expect(page.getByRole('button', { name: en.blog_standard })).toHaveAttribute('aria-pressed', 'true')
  })
})

test('focus mode hides navigation and Escape returns focus to the reader rail', async ({ page }) => {
  await page.goto(article)
  const enter = page.locator('#reader-rail').getByRole('button', { name: en.blog_focus_mode })
  await enter.press('f')
  await expect(page.getByRole('button', { name: en.blog_exit_focus })).toBeFocused()
  await expect(page.getByRole('banner').getByRole('link', { name: en.nav_blog })).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(enter).toBeFocused()
  await expect(page.getByRole('banner').getByRole('link', { name: en.nav_blog })).toBeVisible()
})
