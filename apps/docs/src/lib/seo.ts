import type { Page } from '@/features/pages/source.server'

import { createSeo } from '@nelsonlaidev/seo'
import { createPerson, createTechArticle, createWebSite } from '@nelsonlaidev/seo/json-ld'

import { ENV } from '@/env'

import { SITE } from './site'

declare const __OG_VERSION__: string | undefined

export const seo = createSeo({
  siteName: SITE.name,
  siteUrl: ENV.SITE_URL,
  defaultLocale: 'en-US',
  themeColor: SITE.themeColor,
  titleTemplate: '%s',
})

const author = createPerson({ name: SITE.author, url: 'https://nelsonlai.dev/' })

export function createSeoHead(page: Page) {
  const isHome = page.slug === 'index'
  const title = isHome ? `${SITE.name} | React components by ${SITE.author}` : `${page.title} | ${SITE.name}`

  return seo.head({
    title,
    description: page.description,
    pathname: page.path as `/${string}`,
    type: isHome ? 'website' : 'article',
    ogVersion: __OG_VERSION__,
    imageAlt: `${SITE.name} · ${page.title}. ${page.description}`,
    jsonLd: (metadata) => {
      const schema = { ...metadata, headline: title, author }
      return isHome ? createWebSite(schema) : createTechArticle(schema)
    },
    alternates: [{ type: 'text/markdown', href: new URL(page.markdownUrl, ENV.SITE_URL).href }],
  })
}
