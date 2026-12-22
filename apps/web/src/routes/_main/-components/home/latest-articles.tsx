import type { PostSummary } from '@/features/posts/types'

import { Link } from '@tanstack/react-router'

import { postEdition } from '@/features/posts/cartridge'
import { m } from '@/paraglide/messages'

import { Section } from './section'

export function LatestArticles(props: { posts: PostSummary[] }) {
  const { posts } = props

  return (
    <Section id='blog' title={m.studio_writing()} link={m.home_all_articles()}>
      {posts.map((post) => {
        const { label, summary } = postEdition(post)
        return (
          <Link
            key={post.slug}
            data-post-link={post.slug}
            to='/blog/$slug'
            params={{ slug: post.slug }}
            className='group grid grid-cols-[1fr_auto] items-center gap-[5%] border-t py-[1.65rem] last:pb-0 max-[561px]:flex max-[561px]:flex-col-reverse max-[561px]:items-start max-[561px]:gap-2.5'
          >
            <div>
              <h3
                data-post-headline={post.slug}
                className='text-[clamp(1.15rem,1.55vw,1.5rem)] font-medium tracking-[-.04em] group-hover:underline group-hover:decoration-(--orange) group-hover:decoration-1 group-hover:underline-offset-5'
              >
                {post.title}
              </h3>
              <p className='mt-[.38rem] max-w-[62ch] text-[1.02rem]/[1.57] text-link max-[561px]:text-[.98rem]'>
                {summary}
              </p>
            </div>
            <small className='font-mono text-[.84rem]/[normal] tracking-[-.02em] text-muted-foreground'>
              {post.shortLabel ?? label}
            </small>
          </Link>
        )
      })}
      {posts.length === 0 && <p>{m.blog_empty()}</p>}
    </Section>
  )
}
