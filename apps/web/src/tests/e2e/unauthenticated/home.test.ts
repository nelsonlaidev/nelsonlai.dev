import { expect, test } from '../fixtures/test'
import { a11y } from '../utils/a11y'

test.describe('homepage', () => {
  test('audits a11y issues', async ({ page }) => {
    await page.goto('/')

    await a11y({ page })
  })
})

for (const path of ['/blog', '/projects', '/guestbook', '/privacy']) {
  test(`audits ${path} with dark mode enabled`, async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('theme', 'system')
    })
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await a11y({ page })
  })
}
