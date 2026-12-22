import type { Locale } from '@/paraglide/runtime'

import { allPages } from 'content-collections'

export function listPageMetadata(locale: Locale) {
  return allPages
    .filter((page) => page.locale === locale)
    .map(({ slug, title, description, ogVersion }) => ({ slug, title, description, ogVersion }))
}

export function findPage(slug: string, locale: Locale) {
  return allPages.find((page) => page.slug === slug && page.locale === locale) ?? null
}
