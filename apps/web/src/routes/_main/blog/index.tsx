import { createFileRoute, notFound } from '@tanstack/react-router'
import { cn } from 'cn'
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
    <div className={cn(infoPage, 'pb-24 max-[761px]:pb-16')}>
      <header className='mb-(--page-gap) grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 max-[761px]:items-center max-[761px]:gap-x-2 max-[761px]:gap-y-[.85rem]'>
        <h1 className={cn(infoTitle, 'max-[761px]:[&:lang(es)]:text-[clamp(2.2rem,11.25vw,4rem)]')}>{m.nav_blog()}</h1>
        <p className='col-start-1 text-[clamp(1.05rem,1.42vw,1.25rem)] text-pretty text-link max-[761px]:col-span-full'>
          {m.blog_intro()}
        </p>
        <a
          href={getLocalizedUrl('/rss.xml', getLocale())}
          className={cn(
            actionStyle,
            'col-start-2 row-start-1 gap-[.55rem]! px-4! text-[.94rem]!',
            'max-[761px]:min-h-11! max-[721px]:px-[.85rem]! min-[761px]:row-end-3 min-[761px]:min-h-[2.6rem]',
          )}
        >
          <RssIcon aria-hidden='true' className='stroke-[2.1]! text-signal-ink' />
          RSS
        </a>
      </header>
      <FilteredPosts posts={posts} />
    </div>
  )
}
