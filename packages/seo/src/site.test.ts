import { expect, test } from 'vitest'

import { createAlternateLinks, createOgImageUrl, createRobotsMeta, createSeo } from './index'
import { createBreadcrumbList, createGraph, createSoftwareApplication, createWebPage } from './json-ld'
import { createRobotsResponse } from './server'

const siteUrl = 'https://example.com'

test('site defaults resolve the same URLs for social cards and structured data', () => {
  const seo = createSeo({ siteUrl, siteName: 'Example', defaultLocale: 'en-US', titleTemplate: '%s · Example' })
  const head = seo.head({ title: 'News', description: 'Updates', pathname: '/news/', jsonLd: createWebPage })

  expect(head.meta).toContainEqual({ title: 'News · Example' })
  expect(head.meta).toContainEqual({ property: 'og:locale', content: 'en_US' })
  expect(head.meta).toContainEqual({ property: 'og:image', content: `${siteUrl}/og/news/image.webp` })
  expect(head.links).toEqual([{ rel: 'canonical', href: `${siteUrl}/news/` }])
  expect(JSON.parse(head.scripts[0]?.children ?? '')).toMatchObject({
    '@type': 'WebPage',
    name: 'News',
    image: `${siteUrl}/og/news/image.webp`,
    url: `${siteUrl}/news/`,
  })
})

test('only published translations contribute alternate links and Open Graph locales', () => {
  const seo = createSeo({
    siteUrl,
    siteName: 'Example',
    defaultLocale: 'en',
    locales: ['en', 'ja', 'zh-TW'],
    ogLocales: { en: 'en_US', ja: 'ja_JP', 'zh-TW': 'zh_TW' },
    getUrl: (path, locale) => `${siteUrl}/${locale}${path}`,
  })
  const head = seo.head({
    title: 'News',
    description: 'Updates',
    pathname: '/news',
    locale: 'zh-TW',
    alternateLocales: ['zh-TW', 'ja'],
  })

  expect(head.links).toEqual([
    { rel: 'canonical', href: `${siteUrl}/zh-TW/news` },
    { rel: 'alternate', hrefLang: 'x-default', href: `${siteUrl}/ja/news` },
    { rel: 'alternate', hrefLang: 'ja', href: `${siteUrl}/ja/news` },
    { rel: 'alternate', hrefLang: 'zh-TW', href: `${siteUrl}/zh-TW/news` },
  ])
  expect(seo.alternateLocaleMeta(head.links)).toEqual([{ property: 'og:locale:alternate', content: 'ja_JP' }])
  expect(
    createAlternateLinks({ locales: ['en'], defaultLocale: 'en', publishedLocales: [], getUrl: () => siteUrl }),
  ).toEqual([])
})

test('image versions preserve custom path parameters and include content revisions', () => {
  const url = createOgImageUrl({
    siteUrl,
    pathname: '/',
    imagePath: '/custom.webp?lang=en',
    version: 'build',
    revision: 'page',
  })
  expect(url).toBe(`${siteUrl}/custom.webp?lang=en&v=build.page`)
  expect(createOgImageUrl({ siteUrl, pathname: '/' })).toBe(`${siteUrl}/og/image.webp`)
})

test('robots policies preserve explicit limits and disallowAll replaces every crawl rule', async () => {
  expect(
    createRobotsMeta({ index: true, follow: true, maxImagePreview: 'large', maxSnippet: 0, maxVideoPreview: -1 }),
  ).toEqual({
    name: 'robots',
    content: 'index, follow, max-image-preview:large, max-snippet:0, max-video-preview:-1',
  })
  const response = createRobotsResponse({ siteUrl, disallowAll: true, allow: ['/'] })
  expect(await response.text()).toBe('User-agent: *\nDisallow: /')
})

test('graphs support software and numbered breadcrumb items', () => {
  const graph = createGraph([
    createSoftwareApplication({ name: 'Example' }),
    createBreadcrumbList([{ name: 'Home', item: siteUrl }, { name: 'Tools' }]),
  ])
  expect(graph['@graph']).toMatchObject([
    { '@type': 'SoftwareApplication', name: 'Example' },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { position: 1, name: 'Home' },
        { position: 2, name: 'Tools' },
      ],
    },
  ])
})
