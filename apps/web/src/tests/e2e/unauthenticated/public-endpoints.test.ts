import { TEST_UNIQUE_ID } from '../fixtures/auth'
import { expect, test } from '../fixtures/test'

test('health is a non-cacheable empty response', async ({ request }) => {
  const response = await request.get('/health')
  expect(response.status()).toBe(204)
  expect(response.headers()['cache-control']).toBe('no-store')
  expect(await response.text()).toBe('')
})

test('robots advertises the sitemap and excludes private routes', async ({ request, baseURL }) => {
  const response = await request.get('/robots.txt')
  await expect(response).toBeOK()
  const text = await response.text()

  expect(text).toContain(`Sitemap: ${new URL('/sitemap.xml', baseURL).href}`)
  for (const path of ['/admin', '/account', '/zh-TW/unsubscribe', '/api/']) {
    expect(text).toContain(`Disallow: ${path}`)
  }
})

test('avatar requests allow only supported dimensions and known users', async ({ request }) => {
  const path = `/api/avatar/${TEST_UNIQUE_ID}.webp`
  const image = await request.get(`${path}?size=84`)
  await expect(image).toBeOK()
  expect(image.headers()['content-type']).toBe('image/webp')
  const bytes = await image.body()
  expect(bytes.toString('ascii', 8, 12)).toBe('WEBP')

  const invalidSize = await request.get(`${path}?size=85`)
  expect(invalidSize.status()).toBe(400)
  const missingUser = await request.get('/api/avatar/missing-member.webp')
  expect(missingUser.status()).toBe(404)
})

test('share images serve supported formats and reject missing pages', async ({ request }) => {
  const image = await request.get('/og/about/image.webp')
  await expect(image).toBeOK()
  expect(image.headers()['content-type']).toBe('image/webp')
  const bytes = await image.body()
  expect(bytes.toString('ascii', 8, 12)).toBe('WEBP')
  const missingPage = await request.get('/og/missing-page/image.webp')
  expect(missingPage.status()).toBe(404)
  const invalidFormat = await request.get('/og/about/image.jpg')
  expect(invalidFormat.status()).toBe(404)
})

test('article share cards serve versioned WebP images', async ({ page, request }) => {
  await page.goto('/blog/php')
  const image = await page
    .locator('meta[property="og:image"]')
    .first()
    .evaluate((element) => element.getAttribute('content') ?? '')
  const url = new URL(image)
  expect(url.pathname).toBe('/og/blog/php/image.webp')
  expect(url.searchParams.get('v')).toBeTruthy()
  const response = await request.get(image)
  await expect(response).toBeOK()
  expect(response.headers()['cache-control']).toContain('s-maxage=604800')
  const bytes = await response.body()
  expect(bytes.toString('ascii', 8, 12)).toBe('WEBP')
})
