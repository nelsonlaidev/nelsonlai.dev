import type * as Collections from 'content-collections'

import { allPosts } from 'content-collections'
import { assert, expect, test, vi } from 'vitest'

import { findPost, listPosts } from '@/features/posts/posts.server'
import { baseLocale } from '@/paraglide/runtime'

vi.mock('content-collections', async (importOriginal) => {
  const content = await importOriginal<typeof Collections>()

  return { allPosts: content.allPosts.filter((post) => post.locale !== 'ja') }
})

test('only article details may opt into an English fallback', () => {
  const original = allPosts.find((post) => post.locale === baseLocale && Date.parse(post.availableAt) <= Date.now())
  assert.isDefined(original)
  expect(findPost(original.slug, 'ja', baseLocale)).toMatchObject({ title: original.title, locale: baseLocale })
  expect(findPost(original.slug, 'ja')).toBeNull()
  expect(listPosts('ja')).toEqual([])
  expect(findPost('missing-article', 'ja', baseLocale)).toBeNull()
})
