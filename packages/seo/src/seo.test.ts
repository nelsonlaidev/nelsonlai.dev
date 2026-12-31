import { expect, test } from 'vitest'

import { createIconLinks, createSeoHead } from './index'
import { createRobotsResponse, createSitemapResponse } from './server'

const siteUrl = 'https://example.com'

test('article metadata preserves alternate links and escapes embedded JSON-LD', () => {
  const jsonLd = { headline: '</script><script>' }
  const head = createSeoHead({
    title: 'News',
    description: 'Latest news',
    siteName: 'Example',
    url: siteUrl,
    ogLocale: 'en_US',
    image: { url: `${siteUrl}/news.webp`, alt: 'News', type: 'image/webp', width: 1200, height: 630 },
    type: 'article',
    publishedAt: '2026-01-01',
    updatedAt: '2026-01-02',
    alternates: [{ hrefLang: 'en', href: siteUrl }],
    jsonLd,
  })

  expect(head.meta).toContainEqual({ property: 'article:published_time', content: '2026-01-01' })
  expect(head.meta).toContainEqual({ property: 'article:modified_time', content: '2026-01-02' })
  expect(head.links).toContainEqual({ rel: 'alternate', hrefLang: 'en', href: siteUrl })
  const script = head.scripts[0]?.children ?? ''
  expect(script).not.toContain('<')
  expect(JSON.parse(script)).toEqual(jsonLd)
})

test('sitemaps group translations by pathname and omit invalid dates', async () => {
  const response = await createSitemapResponse(
    [
      { pathname: '/', locale: 'en', url: `${siteUrl}/` },
      { pathname: '/', locale: 'ja', url: `${siteUrl}/ja` },
      { url: `${siteUrl}/about?a=1&b=2`, updatedAt: 'invalid' },
    ],
    'public, max-age=300',
  )
  const xml = await response.text()

  expect(response.headers.get('Cache-Control')).toBe('public, max-age=300')
  expect(xml.match(/hreflang="ja"/g)).toHaveLength(2)
  expect(xml.match(/hreflang="en"/g)).toHaveLength(2)
  expect(xml).toContain('a=1&amp;b=2')
  expect(xml).not.toContain('<lastmod>')
})

test.each([{}, { disallow: [] }, { disallow: ['/_serverFn/'] }])(
  'robots responses exclude server functions exactly once with %j',
  async (options) => {
    const response = createRobotsResponse({ siteUrl, ...options })

    expect(await response.text()).toBe(
      'User-agent: *\nAllow: /\nDisallow: /_serverFn/\n\nSitemap: https://example.com/sitemap.xml',
    )
  },
)

test('robots responses honor custom access rules and cache duration', async () => {
  const response = createRobotsResponse({
    siteUrl,
    allow: ['/', '/api/avatar/*'],
    disallow: ['/api/', '/admin'],
    cacheControl: 'public, max-age=3600',
  })

  expect(response.headers.get('Cache-Control')).toBe('public, max-age=3600')
  expect(await response.text()).toBe(
    'User-agent: *\nAllow: /\nAllow: /api/avatar/*\nDisallow: /_serverFn/\nDisallow: /api/\nDisallow: /admin\n\nSitemap: https://example.com/sitemap.xml',
  )
})

test('icon links support custom sizes and asset paths', () => {
  const links = createIconLinks({
    sizes: [32],
    svg: '/logo.svg',
    appleTouchIcon: '/touch.png',
    manifest: '/app.webmanifest',
  })

  expect(links).toEqual([
    { rel: 'icon', href: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    { rel: 'icon', href: '/logo.svg', sizes: 'any', type: 'image/svg+xml' },
    { rel: 'apple-touch-icon', href: '/touch.png', sizes: '180x180' },
    { rel: 'manifest', href: '/app.webmanifest' },
  ])
})
