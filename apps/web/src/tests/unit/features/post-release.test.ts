import { afterEach, expect, test, vi } from 'vitest'

import { postFeedCacheControl, publishedPosts } from '@/features/posts/posts.server'

vi.mock('content-collections', () => ({
  allPosts: ['en', 'ja'].map((locale, index) => ({
    locale,
    slug: 'scheduled',
    publishedAt: '2030-01-01T00:00:00Z',
    availableAt: index === 0 ? '2030-01-01T00:00:00Z' : '2030-01-01T00:00:10Z',
  })),
}))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

test('a feed expires at each scheduled release and refreshes without a restart', () => {
  vi.stubEnv('DEV', false)
  vi.useFakeTimers()
  const release = Date.parse('2030-01-01T00:00:00Z')
  vi.setSystemTime(release - 1500)
  expect(publishedPosts({ preview: true })).toHaveLength(2)
  expect(publishedPosts()).toHaveLength(0)
  expect(postFeedCacheControl()).toBe('public, max-age=1')
  vi.setSystemTime(release)
  expect(publishedPosts().map((post) => post.locale)).toEqual(['en'])
  expect(postFeedCacheControl()).toBe('public, max-age=10')
  vi.setSystemTime(release + 9999)
  expect(publishedPosts()).toHaveLength(1)
  expect(postFeedCacheControl()).toBe('public, max-age=0')
  vi.setSystemTime(release + 10_000)
  expect(publishedPosts()).toHaveLength(2)
  expect(postFeedCacheControl()).toBe('public, max-age=3600')
})
