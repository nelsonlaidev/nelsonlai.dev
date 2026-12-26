import en from '@messages/en.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }

import { expect, test } from '../fixtures/test'
import { a11y } from '../utils/a11y'

for (const path of ['/missing-page', '/blog/missing-article', '/projects/missing-project']) {
  test(`${path} returns HTTP 404 with a working link home`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page).toHaveTitle(new RegExp(`404 · ${en.receiver_title}`))
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(en.receiver_title)
    await expect(main.getByRole('slider', { name: en.receiver_tune })).toHaveAttribute(
      'aria-valuetext',
      `00 · ${en.receiver_empty}`,
    )
    await main.getByRole('link', { name: en.receiver_home }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nelson Lai')
  })
}

test('localized 404 search reaches the matching language version of a page', async ({ page }) => {
  await page.goto('/zh-TW/missing-page')
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-TW')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(zhTW.receiver_title)
  await page.getByRole('main').getByRole('button', { name: zhTW.receiver_search, exact: true }).click()
  const input = page.getByRole('combobox', { name: zhTW.command_search })
  await expect(input).toBeFocused()
  await page.getByRole('option', { name: new RegExp(`^${zhTW.nav_blog} ·`) }).click()
  await expect(page).toHaveURL('/zh-TW/blog')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(zhTW.nav_blog)
})

test('tuning a missing page with the keyboard opens a full project', async ({ page }) => {
  await page.goto('/lost')
  await a11y({ page })
  const dial = page.getByRole('slider', { name: en.receiver_tune })
  await dial.press('Enter')
  await expect(dial).toHaveAttribute('aria-valuetext', `01 · ${en.nav_home}`)
  await dial.press('ArrowRight')
  await expect(dial).toHaveAttribute('aria-valuetext', '02 · Scoutly')
  await expect(page.getByRole('button', { name: '02 · Scoutly' })).toHaveAttribute('aria-pressed', 'true')
  await dial.press('Enter')
  await expect(page).toHaveURL('/projects/scoutly')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Scoutly')
})

test.describe('failed route loader', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/about')
    await page.route('**/_serverFn/**', async (route) =>
      route.fulfill({ status: 503, json: { message: 'Temporary failure' } }),
    )
    await page.getByRole('banner').getByRole('link', { name: en.nav_projects }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(en.fault_title)
    await expect(page.getByRole('main')).not.toContainText('Temporary failure')
  })

  test('diagnostics remain interactive and retry restores the intended route', async ({ page }) => {
    const dial = page.getByRole('slider', { name: en.fault_tune })
    await dial.press('End')
    await expect(dial).toHaveAttribute('aria-valuetext', `02 · ${en.fault_wave}`)
    await page.unroute('**/_serverFn/**')
    await page.getByRole('button', { name: en.common_retry, exact: true }).click()
    await expect(page).toHaveURL('/projects')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(en.nav_projects)
    await expect(page.getByRole('region', { name: en.studio_featured })).toBeVisible()
    await expect(dial).toBeHidden()
  })

  test('the error page can return home without retrying the failed screen', async ({ page }) => {
    await page.unroute('**/_serverFn/**')
    await page.getByRole('link', { name: en.receiver_home }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nelson Lai')
  })
})
