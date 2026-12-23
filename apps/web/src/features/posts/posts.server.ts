import type { Locale } from '@/paraglide/runtime'
import type { PostSummary } from './types'

import { allPosts } from 'content-collections'

import { isLocale } from '@/paraglide/runtime'

export function isPublishedPost(post: (typeof allPosts)[number]) {
  return Date.parse(post.availableAt) <= Date.now()
}

type Post = (typeof allPosts)[number]

let published: Post[] = []
let nextRelease = 0

export function publishedPosts() {
  if (import.meta.env.DEV) return allPosts

  const now = Date.now()
  if (now < nextRelease) return published

  nextRelease = Number.POSITIVE_INFINITY
  published = allPosts.filter((post) => {
    const release = Date.parse(post.availableAt)
    if (release > now) nextRelease = Math.min(nextRelease, release)

    return release <= now
  })

  return published
}

function summarizePost(post: Post, editions: Post[]): PostSummary {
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

export function listPosts(locale: Locale, limit: number | null = null): PostSummary[] {
  const publishedList = publishedPosts()
  const editions = Map.groupBy(publishedList, (post) => post.slug)

  return publishedList
    .filter((post) => post.locale === locale)
    .toSorted(
      (left, right) =>
        Date.parse(right.publishedAt) - Date.parse(left.publishedAt) || left.slug.localeCompare(right.slug, 'en'),
    )
    .slice(0, limit ?? undefined)
    .map((post) => summarizePost(post, editions.get(post.slug) ?? []))
}
