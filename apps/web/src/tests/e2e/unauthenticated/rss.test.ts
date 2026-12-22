import { allPosts } from 'content-collections'
import { SyntaxValidator } from 'fast-xml-validator'
import { create } from 'xmlbuilder2'

import { isPublishedPost } from '@/features/posts/posts.server'
import { getLocalizedUrl } from '@/lib/url'
import { baseLocale } from '@/paraglide/runtime'

import { expect, test } from '../fixtures/test'

test('serves an RSS feed linking to the published posts', async ({ request }) => {
  const response = await request.get('/rss.xml', { maxRedirects: 0 })
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toMatch(/^application\/rss\+xml;\s*charset=utf-8$/i)

  const xml = await response.text()
  expect(SyntaxValidator.validate(xml)).toBe(true)
  const root = create(xml).root()
  expect(root.node.nodeName).toBe('rss')
  const channel = root.first()
  expect(channel.node.nodeName).toBe('channel')
  expect(channel.find((child) => child.node.nodeName === 'language')?.node.textContent).toBe(baseLocale)

  const links = channel
    .filter((child) => child.node.nodeName === 'item')
    .map((item) => item.find((child) => child.node.nodeName === 'link')?.node.textContent)
  const expected = allPosts
    .filter((post) => isPublishedPost(post) && post.locale === baseLocale)
    .map((post) => getLocalizedUrl(`/blog/${post.slug}`, baseLocale))
  expect(links).toHaveLength(expected.length)
  expect(new Set(links)).toEqual(new Set(expected))
})

test('serves localized RSS metadata and links', async ({ request }) => {
  const response = await request.get('/zh-TW/rss.xml')
  await expect(response).toBeOK()
  const channel = create(await response.text())
    .root()
    .first()
  expect(channel.find((child) => child.node.nodeName === 'language')?.node.textContent).toBe('zh-TW')
  expect(channel.find((child) => child.node.nodeName === 'link')?.node.textContent).toBe(getLocalizedUrl('/', 'zh-TW'))
})
