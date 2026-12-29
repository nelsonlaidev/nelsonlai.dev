import type { Locale } from '@/paraglide/runtime'

import { allPosts } from 'content-collections'

import { isLocale } from '@/paraglide/runtime'

type Post = (typeof allPosts)[number]

export function isPublishedPost(post: Post, now = Date.now()) {
  return Date.parse(post.availableAt) <= now
}

const byDate = allPosts.toSorted(
  (left, right) =>
    Date.parse(right.publishedAt) - Date.parse(left.publishedAt) || left.slug.localeCompare(right.slug, 'en'),
)

let published: Post[] = []
let nextRelease = 0

export function publishedPosts({ preview = import.meta.env.DEV } = {}) {
  if (preview) return byDate

  const now = Date.now()
  if (now < nextRelease) return published

  nextRelease = Number.POSITIVE_INFINITY
  published = byDate.filter((post) => {
    if (isPublishedPost(post, now)) return true

    nextRelease = Math.min(nextRelease, Date.parse(post.availableAt))
    return false
  })

  return published
}

// Feeds generated just before a scheduled release must expire by the time it goes live.
export function postFeedCacheControl() {
  if (import.meta.env.DEV) return 'no-store'

  const maxAge = Math.max(0, Math.min(3600, Math.floor((nextRelease - Date.now()) / 1000)))
  return `public, max-age=${maxAge}`
}

function summarizePost(post: Post, editions: Post[]) {
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    minutes: post.minutes,
    ogVersion: post.ogVersion,
    summary: post.summary,
    lead: post.lead,
    keywords: post.keywords,
    topic: post.topic,
    shortLabel: post.shortLabel,
    cartridge: post.cartridge,
    englishTitle: post.englishTitle,
    translatedTitles: editions
      .filter((translation) => translation.locale !== post.locale)
      .map((translation) => translation.title),
  }
}

export function findPost(slug: string, locale: Locale, fallbackLocale?: Locale) {
  const editions = publishedPosts().filter((item) => item.slug === slug)
  const post =
    editions.find((item) => item.locale === locale) ?? editions.find((item) => item.locale === fallbackLocale)

  if (!post || !isLocale(post.locale)) return null

  return {
    alternateLocales: editions.map((item) => item.locale),
    code: post.code,
    toc: post.toc,
    locale: post.locale,
    ...summarizePost(post, editions),
  }
}

export function listPosts(locale: Locale, limit: number | null = null) {
  const publishedList = publishedPosts()
  const editions = Map.groupBy(publishedList, (post) => post.slug)

  return publishedList
    .filter((post) => post.locale === locale)
    .slice(0, limit ?? undefined)
    .map((post) => summarizePost(post, editions.get(post.slug) ?? []))
}
