import en from '@messages/en.json' with { type: 'json' }

import { getLocalizedUrl } from '@/lib/url'

import { COMMENT_SUBMIT_AND_VIEW_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'

const path = `/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}` as const

test.use({ clipboard: 'granted', reducedMotion: 'reduce' })

test('the outline, progress bar and Back to top follow article jumps', async ({ page }) => {
  await page.goto(path)
  const outline = page.getByRole('navigation', { name: en.blog_on_this_page })
  const section = outline.getByRole('link', { name: 'Storing the Session', exact: true })
  await section.click()
  await expect(page).toHaveURL(`${path}#storing-the-session`)
  await expect(page.locator('#storing-the-session')).toBeInViewport()
  await expect(section).toHaveAttribute('aria-current', 'location')
  const progress = page.locator('#reading-progress')
  await expect
    .poll(async () => progress.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--progress'))))
    .toBeGreaterThan(0)
  await page.getByRole('link', { name: en.blog_back_top }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
  await expect(progress).toHaveCSS('--progress', '0')
})

test('the rail shares the canonical article URL without the current fragment', async ({ page }) => {
  await page.goto(`${path}#preface`)
  const rail = page.locator('#reader-rail')
  await rail.getByRole('button', { name: en.common_copy_url }).click()
  await expect(rail.getByRole('button', { name: en.studio_copied })).toBeVisible()
  expect(await page.evaluate(async () => navigator.clipboard.readText())).toBe(getLocalizedUrl(path, 'en'))
})

test('wrapping and copying a code block preserves its original text', async ({ page }) => {
  await page.goto(path)
  const body = page.locator('#post-body')
  const block = body.locator('pre').first()
  const wrap = body.getByRole('button', { name: en.blog_wrap_code }).first()
  await expect(wrap).toHaveAttribute('aria-pressed', 'false')
  await expect(block).not.toBeEmpty()
  const code = await block.textContent()
  await wrap.click()
  await expect(wrap).toHaveAttribute('aria-pressed', 'true')
  await expect(block).toHaveAttribute('data-wrapped', 'true')
  await body.getByRole('button', { name: en.common_aria_labels_copy_code }).first().click()
  await expect(body.getByRole('button', { name: en.blog_code_copied })).toBeVisible()
  expect(await page.evaluate(async () => navigator.clipboard.readText())).toBe(code)
  await wrap.click()
  await expect(block).toHaveAttribute('data-wrapped', 'false')
})
