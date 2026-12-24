import { css, cx } from '@detent/ui/css'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { RssIcon } from 'lucide-react'

import { actionStyle } from '@/components/action-styles'
import { infoPage, infoTitle } from '@/features/pages/info-layout'
import { getPage } from '@/features/pages/pages.functions'
import { FilteredPosts } from '@/features/posts/filtered-posts'
import { postIndexOptions } from '@/features/posts/post-index'
import { createJsonLdCollectionPage } from '@/lib/json-ld'
import { createSeoHead } from '@/lib/seo'
import { getLocalizedUrl } from '@/lib/url'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/blog/')({
  loader: async ({ context }) => {
    const locale = getLocale()
    const [page, posts] = await Promise.all([
      getPage({ data: { slug: 'blog', locale } }),
      context.queryClient.query(postIndexOptions(locale)),
    ])

    if (!page) throw notFound()

    return { page, posts, locale }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { page, posts, locale } = loaderData
    const pathname = '/blog'

    return createSeoHead({
      ogVersion: posts[0]?.ogVersion,
      title: page.title,
      description: page.description,
      pathname,
      locale,
      jsonLd: createJsonLdCollectionPage({
        ogVersion: posts[0]?.ogVersion,
        title: page.title,
        description: page.description,
        pathname,
        locale,
        items: posts.map((post) => ({
          item: {
            '@type': 'BlogPosting',
            headline: post.title,
            url: getLocalizedUrl(`/blog/${post.slug}`, locale),
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
          },
        })),
      }),
    })
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { posts } = Route.useLoaderData()

  return (
    <div className={cx(infoPage, css({ paddingBottom: '24', '@media (width < 761px)': { paddingBottom: '16' } }))}>
      <header
        className={css({
          display: 'grid',
          gap: '4',
          alignItems: 'flex-end',
          gridTemplateColumns: 'minmax(0, 1fr) auto',
          marginBottom: 'var(--page-gap)',
          '@media (width < 761px)': { alignItems: 'center', columnGap: '2', rowGap: '[.85rem]' },
        })}
      >
        <h1
          className={css(infoTitle, {
            '@media (width < 761px)': { '&:lang(es)': { fontSize: '[clamp(2.2rem, 11.25vw, 4rem)]' } },
          })}
        >
          {m.nav_blog()}
        </h1>
        <p
          className={css({
            gridColumnStart: '1',
            color: 'copy',
            textWrap: 'pretty',
            fontSize: '[clamp(1.05rem, 1.42vw, 1.25rem)]',
            '@media (width < 761px)': { gridColumn: '1 / -1' },
          })}
        >
          {m.blog_intro()}
        </p>
        <a
          href={getLocalizedUrl('/rss.xml', getLocale())}
          className={cx(
            actionStyle,
            css({
              gap: '[.55rem]',
              gridColumnStart: '2',
              paddingInline: '4',
              fontSize: '[.94rem]',
              gridRowStart: '1',
              '@media (width < 761px)': { minHeight: '11' },
              '@media (width < 721px)': { paddingInline: '[.85rem]' },
              '@media (width >= 761px)': { minHeight: '[2.6rem]', gridRowEnd: '3' },
            }),
          )}
        >
          <RssIcon aria-hidden='true' className={css({ strokeWidth: '2.1', color: 'signal-ink' })} />
          RSS
        </a>
      </header>
      <FilteredPosts posts={posts} />
    </div>
  )
}
