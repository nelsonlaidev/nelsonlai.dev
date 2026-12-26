import en from '@messages/en.json' with { type: 'json' }

import { COMMENT_SUBMIT_AND_VIEW_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'
import { a11y } from '../utils/a11y'

const pages = [
  '/',
  '/about',
  '/blog',
  `/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`,
  '/brand',
  '/dashboard',
  '/emails',
  '/guestbook',
  '/privacy',
  '/projects',
  '/projects/scoutly',
  '/terms',
  '/unsubscribe',
  '/uses',
]

for (const viewport of [
  { width: 1280, height: 900 },
  { width: 390, height: 844 },
]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`accessibility at ${viewport.width}px in ${colorScheme} mode`, () => {
      test.use({ viewport, colorScheme, reducedMotion: 'reduce' })

      test.beforeEach(async ({ page }) => {
        await page.addInitScript(() => {
          localStorage.setItem('theme', 'system')
        })
      })

      for (const path of pages) {
        test(path, async ({ page }) => {
          const response = await page.goto(path)
          expect(response?.status()).toBe(200)
          await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme)
          await expect(page.getByRole('main')).toBeVisible()
          await a11y({ page })
        })
      }

      test('/design', async ({ page }) => {
        await page.goto('/design')
        await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme)
        const tokens = page.getByRole('button', { name: en.design_tokens })
        await expect(tokens).toBeEnabled()
        await expect(tokens).toHaveCSS('opacity', '1')
        await a11y({ page })
      })
    })
  }
}
