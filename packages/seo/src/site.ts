import type { Graph, Thing, WithContext } from 'schema-dts'
import type { SeoHeadOptions } from './head'

import { createPrivateSeoHead, createSeoHead } from './head'
import { createAlternateLinks } from './i18n'
import { createThemeColorMeta } from './icons'
import { createOgImageUrl, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from './og'

export type PageMetadata = {
  name: string
  description: string
  url: string
  image: string
  inLanguage: string
}

type Page<Locale extends string> = {
  title: string | null
  description: string
  pathname: `/${string}`
  locale?: Locale
}

type SiteOptions<Locale extends string> = {
  siteName: string
  siteUrl: string
  titleTemplate?: string
  defaultLocale: Locale
  ogLocales?: Record<Locale, string>
  themeColor?: { light: string; dark: string }
  image?: { width: number; height: number; type: string }
  getImageUrl?: (pathname: `/${string}`, locale: Locale, revision?: string) => string
  getImageAlt?: (page: Page<Locale> & { locale: Locale }) => string
} & (
  | { locales: readonly Locale[]; getUrl: (pathname: `/${string}`, locale: Locale) => string }
  | { locales?: never; getUrl?: never }
)

type StructuredData = WithContext<Thing> | Graph

type HeadOptions<Locale extends string> = Page<Locale> &
  Pick<SeoHeadOptions, 'type' | 'publishedAt' | 'updatedAt' | 'robots' | 'noindex' | 'alternates'> & {
    alternateLocales?: readonly string[]
    ogVersion?: string
    imagePath?: string
    imageAlt?: string
    jsonLd?: StructuredData | ((page: PageMetadata) => StructuredData)
  }

export function createSeo<Locale extends string>(site: SiteOptions<Locale>) {
  const { siteName, siteUrl, defaultLocale, locales, ogLocales } = site
  const getUrl = site.getUrl ?? ((pathname: string) => new URL(pathname, siteUrl).href)
  const image = site.image ?? { width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, type: 'image/webp' }

  function openGraphLocale(locale: Locale) {
    return ogLocales?.[locale] ?? (locale === 'en' ? 'en_US' : locale.replaceAll('-', '_'))
  }

  function socialTitle(title: string | null) {
    if (title === null) return siteName
    return site.titleTemplate?.replace('%s', () => title) ?? `${title} | ${siteName}`
  }

  function privateHead(page: Page<Locale>) {
    return createPrivateSeoHead({
      title: socialTitle(page.title),
      description: page.description,
      url: getUrl(page.pathname, page.locale ?? defaultLocale),
    })
  }

  function head(page: HeadOptions<Locale>) {
    const { pathname, locale = defaultLocale, description, imagePath, ogVersion, jsonLd } = page
    const title = socialTitle(page.title)
    const url = getUrl(pathname, locale)
    const imageUrl =
      !imagePath && site.getImageUrl
        ? site.getImageUrl(pathname, locale, ogVersion)
        : createOgImageUrl({ siteUrl, pathname, imagePath, version: ogVersion })
    const alt = page.imageAlt ?? site.getImageAlt?.({ ...page, locale }) ?? title
    const languages = locales
      ? createAlternateLinks({
          locales,
          defaultLocale,
          publishedLocales: page.alternateLocales,
          getUrl: (language) => getUrl(pathname, language),
        })
      : []

    return createSeoHead({
      ...page,
      siteName,
      title,
      url,
      ogLocale: openGraphLocale(locale),
      image: { ...image, url: imageUrl, alt },
      alternates: [...languages, ...(page.alternates ?? [])],
      jsonLd:
        typeof jsonLd === 'function'
          ? jsonLd({ name: page.title ?? siteName, description, url, image: imageUrl, inLanguage: locale })
          : jsonLd,
    })
  }

  // TanStack Router deduplicates meta properties. Render these alongside HeadContent.
  function alternateLocaleMeta(links: ReadonlyArray<{ rel?: string; href?: string; hrefLang?: string } | undefined>) {
    const canonical = links.find((link) => link?.rel === 'canonical')?.href
    return (
      locales
        ?.filter((locale) =>
          links.some((link) => link?.rel === 'alternate' && link.hrefLang === locale && link.href !== canonical),
        )
        .map((locale) => ({
          property: 'og:locale:alternate',
          content: openGraphLocale(locale),
        })) ?? []
    )
  }

  return {
    head,
    privateHead,
    socialTitle,
    alternateLocaleMeta,
    themeMeta: site.themeColor ? createThemeColorMeta(site.themeColor) : [],
  }
}
