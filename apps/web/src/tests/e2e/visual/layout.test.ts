import { expect, test } from '../fixtures/test'

for (const viewport of [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]) {
  for (const theme of ['light', 'dark'] as const) {
    test.describe(`${viewport.width}px · ${theme}`, () => {
      test.use({ viewport, colorScheme: theme })

      for (const route of ['blog', 'projects', 'devices']) {
        test(`/${route}`, async ({ page }) => {
          await page.addInitScript((mode) => {
            localStorage.setItem('theme', mode)
          }, theme)
          await page.goto(`/${route}`)
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
          await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
          await page.evaluate(async () => {
            await document.fonts.ready
            await Promise.all(
              [...document.images]
                .filter((image) => image.getBoundingClientRect().top < innerHeight && image.clientWidth > 0)
                .map(async (image) => image.decode()),
            )
          })
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width)
          await expect(page).toHaveScreenshot(`${route}-${viewport.width}-${theme}.png`)
        })
      }
    })
  }
}
