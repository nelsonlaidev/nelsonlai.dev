import type { PostDetail } from './types'

import { css } from '@detent/ui/css'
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
      className={css({
        display: 'grid',
        position: 'relative',
        alignItems: 'center',
        gridTemplateColumns: 'minmax(0, 1fr) 30%',
        borderBottomWidth: '1px',
        width: '[min(84%, 1180px)]',
        marginInline: 'auto',
        paddingBlock: '[2.1rem]',
        '@media (width < 1251px)': { width: '[89%]' },
        '@media (width < 1041px)': { paddingBlock: '[1.7rem]' },
        _mobile: { display: 'block', width: '[90%]', paddingBottom: '[1.24rem]', paddingTop: '[1.45rem]' },
      })}
    >
      <div className={css({ minWidth: '0', paddingBlock: '4', _mobile: { paddingBlock: '0' } })}>
        <div
          className={css({
            display: 'flex',
            gap: '[.8rem]',
            alignItems: 'center',
            fontSize: '[.98rem]',
            fontWeight: 'emphasis',
            '@media (width < 541px)': { fontSize: '[.94rem]' },
          })}
        >
          <Link
            to='/blog'
            className={css({
              color: 'copy',
              _hover: { color: 'foreground', textUnderlineOffset: '4px', textDecorationLine: 'underline' },
              _mobile: {
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: '11',
                marginBlock: '[min(0px, calc(.5lh - 1.375rem))]',
              },
            })}
          >
            {m.nav_blog()}
          </Link>
          <span className={css({ color: 'var(--edge-hover)', fontWeight: 'normal' })}>/</span>
          <span
            style={{ '--topic-color': color }}
            className={css({
              display: 'flex',
              gap: '[.55rem]',
              alignItems: 'center',
              _before: { borderRadius: 'xs', boxSize: '2', backgroundColor: 'var(--topic-color)', content: '""' },
            })}
          >
            {label}
          </span>
        </div>
        {post.locale !== getLocale() && (
          <p className={css({ marginTop: '3', color: 'muted-foreground', fontSize: 'sm', lineHeight: 'sm' })}>
            {m.blog_english_original()}
          </p>
        )}
        <h1
          lang={post.locale}
          data-post-headline={post.slug}
          className={css({
            marginBottom: '[1.55rem]',
            marginLeft: '[-.056em]',
            marginTop: '5',
            textWrap: 'balance',
            fontSize: '[clamp(2.5rem, 4.24vw, 3.76rem)]',
            fontWeight: '[580]',
            letterSpacing: 'display',
            lineHeight: '[1.09]',
            overflowWrap: 'anywhere',
            _after: {
              display: 'inline-block',
              borderRadius: '[.02em]',
              boxSize: '[.117em]',
              marginLeft: '[.063em]',
              backgroundColor: 'var(--orange)',
              content: '""',
            },
            _mobile: {
              marginBottom: '[1.06rem]',
              marginLeft: '0',
              marginTop: '[.9rem]',
              fontSize: '[clamp(2.2rem, 6.3vw, 2.9rem)]',
            },
            '@media (width < 541px)': { textWrap: 'pretty', ':where(:lang(zh)) &': { textWrap: 'balance' } },
            '&:is(:lang(zh), :lang(ja))': {
              fontSize: '[clamp(2rem, 3.5vw, 3.15rem)]',
              letterSpacing: '[-.032em]',
              lineHeight: 'tight',
            },
          })}
        >
          {post.title}
        </h1>
        <div
          className={css({
            display: 'grid',
            alignItems: 'center',
            justifyContent: 'flex-start',
            columnGap: '[1.125rem]',
            gridTemplateColumns: 'auto auto',
            rowGap: '2',
            color: 'copy',
            fontFamily: 'mono',
            fontSize: 'sm',
            letterSpacing: 'heading',
            lineHeight: 'body',
            '& > *': { display: 'flex', alignItems: 'center' },
            '@media (width < 1041px)': { fontSize: '[.84rem]' },
            _mobile: {
              rowGap: '[.32rem]',
              fontSize: '[.8rem]',
              letterSpacing: '[-.038em]',
              '& svg': { boxSize: '[.94rem]' },
            },
            '@media (width < 361px)': { columnGap: '2' },
            '& svg': { flexShrink: '0', boxSize: '4' },
          })}
        >
          <time className={css({ gap: '[.53rem]', _mobile: { gap: '[.44rem]' } })} dateTime={post.publishedAt}>
            <CalendarIcon aria-hidden='true' />
            <span className={css({ srOnly: true })}>{m.blog_header_published_on()}</span>
            {date}
          </time>
          <span className={css({ gap: '[.53rem]', _mobile: { gap: '[.44rem]' } })}>
            <ClockIcon aria-hidden='true' />
            {m.blog_minutes({ minutes: post.minutes })}
          </span>
          <time
            className={css({
              gap: '[.53rem]',
              color: 'muted-foreground',
              _mobile: { gap: '[.44rem]', fontSize: '[.76rem]', '& svg': { boxSize: '[.86rem]' } },
            })}
            dateTime={post.updatedAt}
          >
            <HistoryIcon aria-hidden='true' />
            {m.common_updated()} {updated}
          </time>
          <span
            className={css({
              columnGap: '4',
              rowGap: '1',
              color: 'muted-foreground',
              fontVariantNumeric: 'tabular-nums',
              flexWrap: 'wrap',
              '& > *': { display: 'flex', gap: '2', alignItems: 'center' },
              '@media (width < 361px)': { columnGap: '2', '& > *': { gap: '1' } },
            })}
          >
            <span>
              <EyeIcon aria-hidden='true' />
              <span className={css({ srOnly: true })}>{m.admin_dashboard_stats_views()} </span>
              {data ? format.number(data.views) : '—'}
            </span>
            <span>
              <HeartIcon aria-hidden='true' />
              <span className={css({ srOnly: true })}>{m.admin_dashboard_stats_likes()} </span>
              {totalLikes === undefined ? '—' : format.number(totalLikes)}
            </span>
          </span>
        </div>
      </div>
      <div
        id='reader-art'
        className={css({
          display: 'grid',
          position: 'relative',
          isolation: 'isolate',
          placeItems: 'center',
          _before: {
            zIndex: '[calc(1 * -1)]',
            inset: '[-10% -8%]',
            position: 'absolute',
            backgroundPosition: 'center',
            backgroundImage: '[radial-gradient(var(--edge) .85px, transparent 1px)]',
            backgroundSize: '15px 15px',
            maskImage: '[radial-gradient(ellipse, #000 36%, transparent 78%)]',
            content: '""',
          },
          _mobile: { display: 'none' },
          '& img:last-child': { filter: '[drop-shadow(0 3px 2px #0008)]' },
          '& svg': { opacity: 1 },
          '& > span': { width: '[94%]' },
        })}
      >
        <Cartridge post={post} />
      </div>
    </header>
  )
}
