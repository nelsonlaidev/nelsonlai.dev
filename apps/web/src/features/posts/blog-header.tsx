import type { PostDetail } from './types'

import { hashKey, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CalendarIcon, ClockIcon, EyeIcon, HeartIcon, HistoryIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useFormatter } from 'use-intl'

import { useFormattedDate } from '@/hooks/use-formatted-date'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { Cartridge, postEdition } from './cartridge'

type BlogHeaderProps = {
  post: PostDetail
  likes: number | undefined
}

export function BlogHeader(props: BlogHeaderProps) {
  const { post, likes } = props
  const { date, label, color } = postEdition(post)
  const format = useFormatter()
  const updated =
    useFormattedDate(post.updatedAt) ??
    format.dateTime(new Date(post.updatedAt), 'short', { timeZone: 'Asia/Hong_Kong' })
  const queryClient = useQueryClient()
  const lastIncrementedSlugRef = useRef<string | undefined>(undefined)
  const mutation = useMutation(
    orpc.posts.incrementView.mutationOptions({
      onSuccess: async (data, { slug }) => {
        const queryKey = orpc.posts.stats.queryKey({ input: { slugs: [slug] } })
        await queryClient.cancelQueries({ queryKey })
        queryClient.setQueryData(queryKey, [data])
        void queryClient.invalidateQueries({
          queryKey: orpc.posts.stats.key(),
          predicate: (query) => query.queryHash !== hashKey(queryKey),
        })
      },
    }),
  )

  const { mutate, data } = mutation
  const totalLikes = likes ?? data?.likes

  useEffect(() => {
    if (lastIncrementedSlugRef.current !== post.slug) {
      lastIncrementedSlugRef.current = post.slug
      mutate({ slug: post.slug })
    }
  }, [mutate, post.slug])

  return (
    <header
      id='post-head'
      className='relative mx-auto grid w-[min(84%,1180px)] grid-cols-[minmax(0,1fr)_30%] items-center border-b py-[2.1rem] max-[1251px]:w-[89%] max-[1041px]:py-[1.7rem] max-[801px]:block max-[801px]:w-[90%] max-[801px]:pt-[1.45rem] max-[801px]:pb-[1.24rem]'
    >
      <div className='min-w-0 py-4 max-[801px]:py-0'>
        <div className='flex items-center gap-[.8rem] text-[.98rem] font-[500] max-[541px]:text-[.94rem]'>
          <Link
            to='/blog'
            className='text-link hover:text-foreground hover:underline hover:underline-offset-4 max-[801px]:my-[min(0px,calc(.5lh-1.375rem))] max-[801px]:inline-flex max-[801px]:min-h-11 max-[801px]:items-center'
          >
            {m.nav_blog()}
          </Link>
          <span className='font-normal text-(--edge-hover)'>/</span>
          <span
            style={{ '--topic-color': color }}
            className='flex items-center gap-[.55rem] before:size-2 before:rounded-xs before:bg-(--topic-color)'
          >
            {label}
          </span>
        </div>
        {post.locale !== getLocale() && (
          <p className='mt-3 text-sm text-muted-foreground'>{m.blog_english_original()}</p>
        )}
        <h1
          lang={post.locale}
          data-post-headline={post.slug}
          className='mt-5 mb-[1.55rem] ml-[-.056em] text-[clamp(2.5rem,4.24vw,3.76rem)] leading-[1.09] font-[580] tracking-[-.052em] text-balance wrap-anywhere after:ml-[.063em] after:inline-block after:size-[.117em] after:rounded-[.02em] after:bg-(--orange) max-[801px]:mt-[.9rem] max-[801px]:mb-[1.06rem] max-[801px]:ml-0 max-[801px]:text-[clamp(2.2rem,6.3vw,2.9rem)] max-[541px]:text-pretty max-[541px]:in-[:lang(zh)]:text-balance [:lang(zh),:lang(ja)]:text-[clamp(2rem,3.5vw,3.15rem)] [:lang(zh),:lang(ja)]:leading-tight [:lang(zh),:lang(ja)]:tracking-[-.032em]'
        >
          {post.title}
        </h1>
        <div className='grid grid-cols-[auto_auto] items-center justify-start gap-x-[1.125rem] gap-y-2 font-mono text-sm/normal tracking-[-.04em] text-link *:flex *:items-center max-[1041px]:text-[.84rem] max-[801px]:gap-y-[.32rem] max-[801px]:text-[.8rem] max-[801px]:tracking-[-.038em] max-[361px]:gap-x-2 [&_svg]:size-4 [&_svg]:shrink-0 max-[801px]:[&_svg]:size-[.94rem]'>
          <time className='gap-[.53rem] max-[801px]:gap-[.44rem]' dateTime={post.publishedAt}>
            <CalendarIcon aria-hidden='true' />
            <span className='sr-only'>{m.blog_header_published_on()}</span>
            {date}
          </time>
          <span className='gap-[.53rem] max-[801px]:gap-[.44rem]'>
            <ClockIcon aria-hidden='true' />
            {m.blog_minutes({ minutes: post.minutes })}
          </span>
          <time
            className='gap-[.53rem] text-muted-foreground max-[801px]:gap-[.44rem] max-[801px]:text-[.76rem] max-[801px]:[&_svg]:size-[.86rem]'
            dateTime={post.updatedAt}
          >
            <HistoryIcon aria-hidden='true' />
            {m.common_updated()} {updated}
          </time>
          <span className='flex-wrap gap-x-4 gap-y-1 text-muted-foreground tabular-nums *:flex *:items-center *:gap-2 max-[361px]:gap-x-2 max-[361px]:*:gap-1'>
            <span>
              <EyeIcon aria-hidden='true' />
              <span className='sr-only'>{m.admin_dashboard_stats_views()} </span>
              {data ? format.number(data.views) : '—'}
            </span>
            <span>
              <HeartIcon aria-hidden='true' />
              <span className='sr-only'>{m.admin_dashboard_stats_likes()} </span>
              {totalLikes === undefined ? '—' : format.number(totalLikes)}
            </span>
          </span>
        </div>
      </div>
      <div
        id='reader-art'
        className='relative isolate grid place-items-center before:absolute before:inset-[-10%_-8%] before:-z-1 before:bg-[radial-gradient(var(--edge)_.85px,transparent_1px)] before:mask-[radial-gradient(ellipse,#000_36%,transparent_78%)] before:bg-size-[15px_15px] before:bg-center max-[801px]:hidden [&_img:last-child]:drop-shadow-[0_3px_2px_#0008] [&_svg]:opacity-100 [&>span]:w-[94%]'
      >
        <Cartridge post={post} />
      </div>
    </header>
  )
}
