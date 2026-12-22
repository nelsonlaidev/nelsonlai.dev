import type { AnyRouteMatch } from '@tanstack/react-router'
import type { Thing, WithContext } from 'schema-dts'
import type { Locale } from '@/paraglide/runtime'

import { m } from '@/paraglide/messages'
import { baseLocale, locales } from '@/paraglide/runtime'

import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from './og'
import { SITE } from './site'
import { getLocalizedUrl, getOgImageUrl } from './url'

type SeoHeadOptions = {
  /** Use null for the site name without a page title suffix. */
  title: string | null
  description: string
  pathname: `/${string}`
  locale: Locale
  alternateLocales?: string[]
  noindex?: boolean
  ogVersion?: string
  jsonLd?: WithContext<Thing>
} & (
  | {
      type?: 'website'
    }
  | {
      type: 'article'
      publishedAt: string
      updatedAt?: string
    }
)

const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  en: 'en_US',
  'zh-TW': 'zh_TW',
  'zh-CN': 'zh_CN',
  ja: 'ja_JP',
  es: 'es_ES',
  'pt-BR': 'pt_BR',
}

export function createPrivateSeoHead(options: Pick<SeoHeadOptions, 'title' | 'description' | 'pathname' | 'locale'>) {
  const { title, description, pathname, locale } = options

  return {
    meta: [
      { title: socialTitle(title) },
      { name: 'description', content: description },
      { name: 'robots', content: 'noindex, nofollow' },
      { name: 'googlebot', content: 'noindex, nofollow' },
    ],
    links: [{ rel: 'canonical', href: getLocalizedUrl(pathname, locale) }],
  }
}

export function socialTitle(title: string | null) {
  return title === null ? SITE.name : `${title} | ${SITE.name}`
}

export function createSeoHead(options: SeoHeadOptions) {
  const { title, description, pathname, locale, jsonLd } = options
  const pageTitle = socialTitle(title)
  const canonicalUrl = getLocalizedUrl(pathname, locale)
  const imageUrl = getOgImageUrl(pathname, locale, options.ogVersion)
  const imageAlt =
    pathname === '/'
      ? m.metadata_home_image_alt({}, { locale })
      : m.metadata_page_image_alt({ title: title ?? SITE.name, description }, { locale })

  const meta: AnyRouteMatch['meta'] = [
    { title: pageTitle },
    { name: 'description', content: description },
    { property: 'og:type', content: options.type ?? 'website' },
    { property: 'og:site_name', content: SITE.name },
    { property: 'og:locale', content: OPEN_GRAPH_LOCALES[locale] },
    { property: 'og:title', content: pageTitle },
    { property: 'og:description', content: description },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:image', content: imageUrl },
    { property: 'og:image:type', content: 'image/webp' },
    { property: 'og:image:width', content: String(OG_IMAGE_WIDTH) },
    { property: 'og:image:height', content: String(OG_IMAGE_HEIGHT) },
    { property: 'og:image:alt', content: imageAlt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: pageTitle },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: imageUrl },
    { name: 'twitter:image:alt', content: imageAlt },
  ]

  if (options.noindex) meta.push({ name: 'robots', content: 'noindex, nofollow' })

  if (options.type === 'article') {
    meta.push({ property: 'article:published_time', content: options.publishedAt })

    if (options.updatedAt) {
      meta.push({ property: 'article:modified_time', content: options.updatedAt })
    }
  }

  const alternates = locales.filter((value) => !options.alternateLocales || options.alternateLocales.includes(value))
  const defaultLocale = alternates.includes(baseLocale) ? baseLocale : (alternates[0] ?? options.locale)

  return {
    meta,
    scripts: jsonLd
      ? [{ type: 'application/ld+json', children: JSON.stringify(jsonLd).replaceAll('<', '\\u003c') }]
      : [],
    links: [
      { rel: 'canonical', href: canonicalUrl },
      { rel: 'alternate', hrefLang: 'x-default', href: getLocalizedUrl(pathname, defaultLocale) },
      ...alternates.map((alternateLocale) => ({
        rel: 'alternate',
        hrefLang: alternateLocale,
        href: getLocalizedUrl(pathname, alternateLocale),
      })),
    ],
  }
}
