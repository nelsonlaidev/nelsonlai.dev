import type { SitemapItemLoose } from 'sitemap'

import { Readable } from 'node:stream'

import { createFileRoute } from '@tanstack/react-router'
import { allPages, allProjects } from 'content-collections'
import { EnumChangefreq, ErrorLevel, SitemapStream, streamToPromise } from 'sitemap'

import { postFeedCacheControl, publishedPosts } from '@/features/posts/posts.server'
import { getLocalizedUrl } from '@/lib/url'
import { locales } from '@/paraglide/runtime'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const published = publishedPosts({ preview: false })
        const entries = locales.flatMap((locale) => {
          const posts = published.filter((post) => post.locale === locale)
          const projects = allProjects.filter((project) => project.locale === locale)

          return [
            { pathname: '/' as const, priority: 1, frequency: EnumChangefreq.MONTHLY, updatedAt: undefined },
            ...(['/brand', '/design'] as const).map((pathname) => ({
              pathname,
              priority: 0.5,
              frequency: EnumChangefreq.MONTHLY,
              updatedAt: undefined,
            })),
            ...allPages
              .filter((page) => page.locale === locale)
              .map((page) => {
                let priority = 0.5
                let frequency = EnumChangefreq.MONTHLY
                let updatedAt: string | undefined = page.updatedAt

                if (['about', 'blog', 'projects'].includes(page.slug)) {
                  priority = 0.8
                }

                if (['privacy', 'terms'].includes(page.slug)) {
                  priority = 0.4
                  frequency = EnumChangefreq.YEARLY
                }

                if (page.slug === 'blog') {
                  frequency = EnumChangefreq.WEEKLY
                  updatedAt = getLatestUpdatedAt(page.updatedAt, posts)
                } else if (page.slug === 'projects') {
                  updatedAt = getLatestUpdatedAt(page.updatedAt, projects)
                }

                return { pathname: `/${page.slug}` as const, priority, frequency, updatedAt }
              }),
            ...projects.map((project) => ({
              pathname: `/projects/${project.slug}` as const,
              priority: 0.6,
              frequency: EnumChangefreq.MONTHLY,
              updatedAt: project.updatedAt,
            })),
            ...posts.map((post) => ({
              pathname: `/blog/${post.slug}` as const,
              priority: 0.6,
              frequency: EnumChangefreq.MONTHLY,
              updatedAt: post.updatedAt,
            })),
          ].map((entry) => ({ ...entry, locale, url: getLocalizedUrl(entry.pathname, locale) }))
        })

        const alternatives = new Map<string, Array<{ lang: string; url: string }>>()
        for (const { pathname, locale, url } of entries) {
          const links = alternatives.get(pathname) ?? []
          links.push({ lang: locale, url })
          alternatives.set(pathname, links)
        }

        const urls: SitemapItemLoose[] = entries.map(({ url, updatedAt, frequency, priority, pathname }) => ({
          url,
          lastmod: updatedAt && Number.isFinite(Date.parse(updatedAt)) ? updatedAt : undefined,
          changefreq: frequency,
          priority,
          links: alternatives.get(pathname),
        }))

        const stream = new SitemapStream({
          level: ErrorLevel.THROW,
          xmlns: { news: false, video: false, xhtml: true, image: false },
        })

        const xml = await streamToPromise(Readable.from(urls).pipe(stream))

        return new Response(xml.toString(), {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': postFeedCacheControl(),
          },
        })
      },
    },
  },
})

function getLatestUpdatedAt(pageUpdatedAt: string, items: ReadonlyArray<{ updatedAt: string }>) {
  const timestamps = [Date.parse(pageUpdatedAt), ...items.map((item) => Date.parse(item.updatedAt))]
  const latest = Math.max(...timestamps.filter((time) => Number.isFinite(time)))

  return Number.isFinite(latest) ? new Date(latest).toISOString() : undefined
}
