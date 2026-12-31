import en from '@messages/en.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }

import { LOCALE_LABELS } from '@/lib/locales'
import { SITE } from '@/lib/site'

import { expect, test } from '../fixtures/test'
import { a11y } from '../utils/a11y'

test.describe('brand', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/brand')
    // The server renders a native select until the desktop trigger takes over.
    await expect(page.getByRole('combobox', { name: en.brand_page })).toHaveText(en.nav_home)
  })

  test('brand preview shares the selected page, locale and platform and downloads the matching image', async ({
    page,
  }) => {
    await page.getByRole('combobox', { name: en.brand_page }).click()
    await page.getByRole('option', { name: 'Scoutly', exact: true }).click()
    await page.getByRole('combobox', { name: en.brand_language }).click()
    await page.getByRole('option', { name: LOCALE_LABELS['zh-TW'], exact: true }).click()
    const platform = page.getByRole('group', { name: en.brand_platform })
    await platform.getByRole('button', { name: 'Discord' }).click()
    await expect(page).toHaveURL(/platform=discord/)
    const query = new URL(page.url()).searchParams
    expect(query.get('page')).toBe('project-scoutly')
    expect(query.get('locale')).toBe('zh-TW')
    await page.reload()
    await expect(platform.getByRole('button', { name: 'Discord' })).toHaveAttribute('aria-pressed', 'true')
    const figure = page.getByRole('figure')
    await expect(figure).toContainText('Scoutly')
    await expect(figure.getByRole('link', { name: en.brand_open })).toHaveAttribute('href', '/zh-TW/projects/scoutly')
    const image = figure.getByRole('img')
    await expect(image).toHaveAttribute('src', /^\/zh-TW\/og\/projects\/scoutly\/image\.webp\?v=.+/)
    await expect(image).toHaveJSProperty('naturalWidth', 1200)
    await expect(image).toHaveJSProperty('naturalHeight', 630)
    const download = page.getByRole('link', { name: en.brand_download })
    await expect(download).toHaveAttribute('href', /^\/zh-TW\/og\/projects\/scoutly\/image\.webp\?v=.+/)
    const waiting = page.waitForEvent('download')
    await download.click()
    const result = await waiting
    expect(result.suggestedFilename()).toBe('nelson-lai-project-scoutly-zh-TW.webp')
    expect(await result.failure()).toBeNull()
  })

  test('opens the selected English page under a different language preference', async ({ page, context }) => {
    await context.setExtraHTTPHeaders({ 'Accept-Language': 'ja' })
    await page.goto('/ja/brand?page=about&locale=en')
    const link = page.getByRole('figure').getByRole('link', { name: /.+/ }).first()
    const popup = page.waitForEvent('popup')
    await link.click()
    const target = await popup
    await expect(target.locator('html')).toHaveAttribute('lang', 'en')
    await expect(target).toHaveURL('/about?previewLocale=en')
  })

  test('brand preview wraps backwards from home and returns to the original page', async ({ page }) => {
    const open = page.getByRole('link', { name: en.brand_open })
    await expect(open).toHaveAttribute('href', '/?previewLocale=en')
    await page.getByRole('button', { name: en.brand_previous }).click()
    await expect(open).toHaveAttribute('href', /^\/blog\//)
    await page.getByRole('button', { name: en.brand_next }).click()
    await expect(open).toHaveAttribute('href', '/?previewLocale=en')
    await expect(page.getByRole('combobox', { name: en.brand_page })).toHaveText(en.nav_home)
  })

  test('brand assets serve the advertised files and link to the design system', async ({ page, request }) => {
    const main = page.getByRole('main')
    await Promise.all(
      (
        [
          ['/mark.svg', 'image/svg+xml'],
          ['/favicon.svg', 'image/svg+xml'],
          ['/favicon.ico', 'image/'],
          ['/apple-touch-icon.png', 'image/png'],
        ] as const
      ).map(async ([href, mime]) => {
        await expect(main.locator(`a[href="${href}"]`)).toBeVisible()
        const asset = await request.get(href)
        await expect(asset).toBeOK()
        expect(asset.headers()['content-type']).toContain(mime)
        const bytes = await asset.body()
        expect(bytes.byteLength).toBeGreaterThan(0)
      }),
    )
    await main.getByRole('link', { name: en.nav_design }).click()
    await expect(page).toHaveURL('/design')
    await expect(page.getByRole('button', { name: en.design_tokens })).toBeEnabled()
  })
})

test('the about album updates the scene, caption and selected slide and wraps to the beginning', async ({ page }) => {
  await page.goto('/about')
  const slides = page.getByRole('group', { name: en.about_album_slides })
  const next = page.getByRole('button', { name: en.about_album_next, exact: true })
  await next.click()
  await expect(slides.getByRole('button', { name: `02 · ${en.about_album_labels_1}`, exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByRole('img', { name: en.about_album_alt_1 })).toBeVisible()
  await expect(page.getByText(en.about_album_scenes_1)).toBeVisible()
  await slides.getByRole('button', { name: `04 · ${en.about_album_labels_3}`, exact: true }).click()
  await expect(page.getByText(en.about_album_scenes_3)).toBeVisible()
  await next.press('Enter')
  await expect(slides.getByRole('button', { name: `01 · ${en.about_album_labels_0}`, exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByRole('img', { name: en.about_album_alt_0 })).toBeVisible()
})

test('about links to contact, guestbook, dashboard and the full setup', async ({ page }) => {
  await page.goto('/about')
  const main = page.getByRole('main')
  await expect(main.getByRole('link', { name: SITE.email })).toHaveAttribute('href', `mailto:${SITE.email}`)
  await expect(main.locator('a[href="/guestbook"]')).toBeVisible()
  await expect(main.locator('a[href="/dashboard"]')).toBeVisible()
  await main.getByRole('link', { name: en.about_album_tools }).click()
  await expect(page).toHaveURL('/uses')
  await expect(page.getByRole('region', { name: en.uses_setup })).toBeVisible()
})

test('desk lighting works independently of site appearance and hidden markers survive reload', async ({ page }) => {
  await page.goto('/uses')
  const markers = page.getByRole('button', { name: en.uses_markers })
  const night = page.getByRole('button', { name: en.uses_night, exact: true })
  await expect(markers).toHaveAttribute('aria-pressed', 'true')
  await night.click()
  await expect(night).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await markers.click()
  await expect(markers).toHaveAttribute('aria-pressed', 'false')
  await page.reload()
  await expect(markers).toHaveAttribute('aria-pressed', 'false')
  await markers.click()
  await expect(markers).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: en.uses_day, exact: true }).click()
  await expect(night).toHaveAttribute('aria-pressed', 'false')
})

test('desk pins and list entries share a deep link and selection', async ({ page }) => {
  await page.goto('/uses#gear-laptop')
  const laptop = page.locator('[data-pin="gear-laptop"]')
  await expect(laptop).toHaveAttribute('aria-pressed', 'true')
  const keyboard = page.locator('[data-pin="gear-keyboard"]')
  const row = page.locator('#gear-keyboard').getByRole('button')
  await keyboard.click()
  await expect(page).toHaveURL('/uses#gear-keyboard')
  await expect(laptop).toHaveAttribute('aria-pressed', 'false')
  await expect(row).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(keyboard).toHaveAttribute('aria-pressed', 'true')
  await row.click()
  await expect(keyboard).toHaveAttribute('aria-pressed', 'false')
  await expect(page).toHaveURL('/uses')
})

for (const [prefix, messages] of [
  ['', en],
  ['/zh-TW', zhTW],
] as const) {
  test(`legal pages preserve the locale and link to real article sections under ${prefix || '/'}`, async ({ page }) => {
    await page.goto(`${prefix}/privacy`)
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(messages.common_labels_privacy)
    await expect(main.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}/)
    const toc = main.getByRole('complementary').getByRole('link')
    const anchors = await toc.evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
    expect(anchors.length).toBeGreaterThan(1)
    expect(
      await main
        .locator('h2[id]')
        .evaluateAll((headings) => headings.map((heading) => `#${encodeURIComponent(heading.id)}`)),
    ).toEqual(anchors)
    await toc.nth(1).click()
    await expect(page).toHaveURL(`${prefix}/privacy${anchors[1]}`)
    await main.getByRole('link', { name: messages.common_labels_terms, exact: true }).first().click()
    await expect(page).toHaveURL(`${prefix}/terms`)
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(messages.common_labels_terms)
    await a11y({ page })
    await main.getByRole('link', { name: messages.common_labels_privacy, exact: true }).first().click()
    await expect(page).toHaveURL(`${prefix}/privacy`)
  })
}
