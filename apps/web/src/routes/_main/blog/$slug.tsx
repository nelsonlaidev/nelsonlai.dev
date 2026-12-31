import { createBlogPosting } from '@nelsonlaidev/seo/json-ld'
import { createFileRoute, notFound } from '@tanstack/react-router'
import * as z from 'zod'

import { postIndexOptions } from '@/features/posts/post-index'
import { getPost, getPosts } from '@/features/posts/posts.functions'
import { ArticleDetail } from '@/features/posts/reader'
import { author } from '@/lib/json-ld'
import { createSeoHead } from '@/lib/seo'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/blog/$slug')({
  validateSearch: (search) => {
    const parsed = z
      .object({ comment: z.string().min(1).max(100).optional(), reply: z.string().min(1).max(100).optional() })
      .safeParse(search)

    return parsed.success ? parsed.data : { comment: undefined, reply: undefined }
  },
  loader: async ({ context, params }) => {
    const locale = getLocale()
    const [post, summaries] = await Promise.all([
      getPost({ data: { slug: params.slug, locale } }),
      // Only serialize the adjacent posts on a cold article load. Client navigation
      // can reuse the full index from the blog or command menu.
      import.meta.env.SSR ? getPosts({ data: { locale } }) : context.queryClient.query(postIndexOptions(locale)),
    ])

    if (!post) throw notFound()

    const index = summaries.findIndex((item) => item.slug === post.slug)
    const previous = index === -1 ? undefined : summaries[index + 1]
    const next = summaries[index - 1]

    return { post, locale, next, previous }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { post } = loaderData
    const locale = post.locale
    const pathname = `/blog/${post.slug}` as const

    const head = createSeoHead({
      alternateLocales: post.alternateLocales,
      ogVersion: post.ogVersion,
      title: post.title,
      description: post.description,
      pathname,
      locale,
      type: 'article',
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
      robots: locale === loaderData.locale ? undefined : { index: false, follow: true },
      jsonLd: ({ url, name, ...metadata }) =>
        createBlogPosting({
          ...metadata,
          headline: name,
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          author,
          publisher: author,
        }),
    })
    return { ...head, meta: [...head.meta, { name: 'format-detection', content: 'telephone=no,email=no,address=no' }] }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { post, locale, next, previous } = Route.useLoaderData()
  const { comment, reply } = Route.useSearch()

  return (
    <ArticleDetail
      key={`${locale}:${post.slug}`}
      post={post}
      next={next}
      previous={previous}
      comment={comment}
      reply={reply}
    />
  )
}
