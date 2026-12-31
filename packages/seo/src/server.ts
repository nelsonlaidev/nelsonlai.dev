import type { SitemapItemLoose } from 'sitemap'

import { Readable } from 'node:stream'

import { ErrorLevel, SitemapStream, streamToPromise } from 'sitemap'

export { EnumChangefreq } from 'sitemap'

type SitemapEntry = {
  url: string
  updatedAt?: string
  frequency?: SitemapItemLoose['changefreq']
  priority?: number
} & ({ locale: string; pathname: string } | { locale?: never; pathname?: never })

export async function createSitemapResponse(entries: readonly SitemapEntry[], cacheControl?: string) {
  const alternatives = new Map<string, Array<{ lang: string; url: string }>>()

  for (const { pathname, locale, url } of entries) {
    if (!locale || !pathname) continue

    const links = alternatives.get(pathname) ?? []
    links.push({ lang: locale, url })
    alternatives.set(pathname, links)
  }

  const urls: SitemapItemLoose[] = entries.map(({ url, updatedAt, frequency, priority, pathname }) => ({
    url,
    lastmod: updatedAt && Number.isFinite(Date.parse(updatedAt)) ? updatedAt : undefined,
    changefreq: frequency,
    priority,
    links: pathname ? alternatives.get(pathname) : undefined,
  }))

  const stream = new SitemapStream({
    level: ErrorLevel.THROW,
    xmlns: { news: false, video: false, xhtml: true, image: false },
  })

  const xml = await streamToPromise(Readable.from(urls).pipe(stream))

  return new Response(xml.toString(), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      ...(cacheControl && { 'Cache-Control': cacheControl }),
    },
  })
}

type RobotsOptions = {
  siteUrl: string
  disallowAll?: boolean
  allow?: readonly string[]
  disallow?: readonly string[]
  cacheControl?: string
}

export function createRobotsResponse(options: RobotsOptions) {
  const { siteUrl, allow = ['/'], cacheControl } = options
  const disallow = [...new Set(['/_serverFn/', ...(options.disallow ?? [])])]
  const robots = options.disallowAll
    ? 'User-agent: *\nDisallow: /'
    : [
        'User-agent: *',
        ...allow.map((path) => `Allow: ${path}`),
        ...disallow.map((path) => `Disallow: ${path}`),
        '',
        `Sitemap: ${new URL('/sitemap.xml', siteUrl).href}`,
      ].join('\n')

  return new Response(robots, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      ...(cacheControl && { 'Cache-Control': cacheControl }),
    },
  })
}
