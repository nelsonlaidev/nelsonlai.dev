import type { RobotsPolicy } from './robots'

import { createRobotsMeta } from './robots'

type Page = {
  title: string
  description: string
  url: string
}

export type SeoHeadOptions = Page & {
  siteName: string
  ogLocale: string
  image: { url: string; alt: string; type: string; width: number; height: number }
  type?: 'website' | 'article'
  publishedAt?: string
  updatedAt?: string
  noindex?: boolean
  robots?: RobotsPolicy
  jsonLd?: object
  alternates?: ReadonlyArray<{ href: string; hrefLang?: string; type?: string }>
}

export function createPrivateSeoHead(page: Page) {
  return {
    meta: [
      { title: page.title },
      { name: 'description', content: page.description },
      createRobotsMeta({ index: false, follow: false }),
      { name: 'googlebot', content: 'noindex, nofollow' },
    ],
    links: [{ rel: 'canonical', href: page.url }],
  }
}

export function createSeoHead(options: SeoHeadOptions) {
  const { title, description, url, siteName, ogLocale, image, jsonLd, alternates = [] } = options
  const meta: Array<{ title: string } | { name: string; content: string } | { property: string; content: string }> = [
    { title },
    { name: 'description', content: description },
    { property: 'og:type', content: options.type ?? 'website' },
    { property: 'og:site_name', content: siteName },
    { property: 'og:locale', content: ogLocale },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: image.url },
    { property: 'og:image:type', content: image.type },
    { property: 'og:image:width', content: String(image.width) },
    { property: 'og:image:height', content: String(image.height) },
    { property: 'og:image:alt', content: image.alt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image.url },
    { name: 'twitter:image:alt', content: image.alt },
  ]

  if (options.noindex) meta.push(createRobotsMeta({ index: false, follow: false }))
  else if (options.robots) meta.push(createRobotsMeta(options.robots))

  if (options.type === 'article' && options.publishedAt) {
    meta.push({ property: 'article:published_time', content: options.publishedAt })

    if (options.updatedAt) {
      meta.push({ property: 'article:modified_time', content: options.updatedAt })
    }
  }

  return {
    meta,
    scripts: jsonLd
      ? [{ type: 'application/ld+json', children: JSON.stringify(jsonLd).replaceAll('<', '\\u003c') }]
      : [],
    links: [{ rel: 'canonical', href: url }, ...alternates.map((link) => ({ rel: 'alternate', ...link }))],
  }
}
