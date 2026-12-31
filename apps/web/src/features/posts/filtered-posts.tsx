import './blog.css'

import type { PostSummary } from './types'

import { devices } from '@nelsonlaidev/devices'
import { Cartridge, PostIcon } from '@nelsonlaidev/devices/nl02'
import { useDeviceEntry } from '@nelsonlaidev/devices/use-device-entry'
import { cn } from '@nelsonlaidev/ui/cn'
import { Link, useHydrated } from '@tanstack/react-router'
import { BookOpenIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import * as z from 'zod'

import { primaryActionStyle } from '@/components/action-styles'
import { catalogIcon, catalogSearch, stepControls } from '@/features/pages/info-layout'
import { useCatalogSearch } from '@/features/pages/use-catalog-search'
import { indexSearchItem, searchScore } from '@/lib/search'
import { m } from '@/paraglide/messages'

import { postEdition } from './cartridge'

const archive = z.object({
  slug: z.string().optional(),
  query: z.string(),
})

export function FilteredPosts(props: { posts: PostSummary[] }) {
  const { posts } = props
  const hydrated = useHydrated()
  const featureRef = useRef<HTMLElement>(null)
  const list = useMemo(
    () =>
      posts.map((post) => {
        const edition = postEdition(post)
        return { ...post, ...edition, search: indexSearchItem({ title: post.title, aliases: edition.aliases }) }
      }),
    [posts],
  )
  const featured = list.slice(0, 4)
  const { initial, inputRef, query, term, searching, setQuery } = useCatalogSearch('nl.blog.locale', archive, capture)
  const [selection, setSelection] = useState(() =>
    Math.max(
      0,
      featured.findIndex((post) => post.slug === initial?.slug),
    ),
  )
  const [changed, setChanged] = useState(false)
  const index = hydrated && featured[selection] ? selection : 0
  const active = featured[index]

  useDeviceEntry(featureRef, 'cartridge', Boolean(active))

  function capture(query: string): z.infer<typeof archive> {
    return { slug: active?.slug, query }
  }

  const visible = searching ? list.filter((post) => searchScore(post.search, term) > 0) : list

  function step(direction: number) {
    setChanged(true)
    setSelection((current) => (current + featured.length + direction) % featured.length)
  }

  return (
    <>
      {active && !searching && (
        <section
          ref={featureRef}
          data-post-feature=''
          data-eject={changed}
          aria-label={m.blog_featured_articles()}
          onKeyDownCapture={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault()
              step(event.key === 'ArrowLeft' ? -1 : 1)
            }
          }}
          className='grid items-center overflow-hidden rounded-[18px] border border-edge bg-linear-112 from-card to-[color-mix(in_srgb,var(--background)_62%,var(--card))] max-[721px]:bg-linear-to-b max-[721px]:to-[color-mix(in_srgb,var(--background)_65%,var(--card))] min-[721px]:grid-cols-[45%_minmax(0,1fr)] min-[1021px]:grid-cols-[49%_minmax(0,1fr)]'
        >
          <div className='relative isolate grid place-items-center self-stretch before:absolute before:inset-0 before:-z-1 before:bg-[radial-gradient(circle,color-mix(in_srgb,var(--foreground)_13%,transparent)_.9px,transparent_1px)] before:bg-size-[16px_16px] before:bg-center after:absolute after:top-[1.2rem] after:left-[1.35rem] after:h-1.5 after:w-10 after:bg-[repeating-linear-gradient(110deg,var(--detail)_0_1.5px,transparent_1.5px_5px)] max-[721px]:before:mask-b-from-0% min-[721px]:before:mask-r-from-36%'>
            <div
              data-cartridge-control=''
              className='relative w-[94%] max-[721px]:w-[min(98%,23.5rem)] min-[721px]:max-[1021px]:w-[99%]'
            >
              <Cartridge post={active} edition={active} />
              <button
                type='button'
                onClick={() => {
                  step(1)
                }}
                aria-label={`${devices.nl02.code} · ${m.blog_next_post()} · ${active.lines.join(' ')} ${active.stamp}`}
                title={m.blog_next_post()}
                className='absolute inset-0 size-full rounded-dialog focus-visible:outline-2! focus-visible:-outline-offset-16!'
              />
            </div>
          </div>

          <div className='min-w-0 py-[clamp(2rem,3vw,3.25rem)] pr-[clamp(2.2rem,4vw,4rem)] pl-[2%] max-[721px]:p-[0_1.4rem_1.55rem] max-[441px]:px-[1.15rem] max-[441px]:pb-[1.35rem] max-[366px]:px-[.95rem] min-[721px]:max-[1021px]:p-[1.8rem_1.8rem_1.8rem_2%] min-[721px]:max-[801px]:pr-[1.35rem]'>
            <div className='grid grid-cols-1' aria-live='polite' aria-atomic='true'>
              {featured.map((post) => (
                <div
                  key={post.slug}
                  aria-hidden={active !== post}
                  className='col-start-1 row-start-1 min-w-0 self-center aria-hidden:invisible'
                >
                  <div className='flex flex-wrap items-center gap-x-[.78rem] gap-y-[.22rem] font-mono text-[.86rem] leading-[1.6] tracking-[-.035em] text-muted-foreground max-[1021px]:gap-[.55rem] max-[1021px]:text-caption max-[481px]:gap-y-[.28rem]'>
                    <span className='flex items-center gap-[.55rem] font-sans text-compact leading-[normal] font-[550] tracking-label text-foreground before:size-[.52rem] before:rounded-xs before:bg-orange after:ml-1 after:h-3.5 after:w-px after:bg-edge max-[801px]:text-[.85rem] max-[481px]:basis-full max-[481px]:after:hidden max-[366px]:text-[.83rem]'>
                      {post.label}
                    </span>
                    <time dateTime={post.publishedAt}>{post.date}</time>
                    <span className="before:mr-[.78rem] before:content-['·'] max-[1021px]:before:mr-[.55rem] max-[366px]:hidden">
                      {m.blog_minutes({ minutes: post.minutes })}
                    </span>
                  </div>
                  <h2
                    data-post-headline={post.slug}
                    className={cn(
                      'mt-[1.08rem] mb-[.92rem] text-[clamp(2.1rem,3.38vw,3.1rem)] leading-[1.105] font-heading tracking-[-.046em] text-balance wrap-anywhere',
                      'max-[721px]:my-[.7rem] max-[721px]:text-[clamp(1.65rem,6.65vw,2.12rem)] min-[721px]:max-[1021px]:text-[clamp(1.83rem,3.55vw,2.3rem)]',
                      '[:lang(zh),:lang(ja)]:text-[clamp(1.85rem,2.94vw,2.68rem)] [:lang(zh),:lang(ja)]:leading-[1.24] [:lang(zh),:lang(ja)]:tracking-interface',
                      'max-[721px]:[:lang(zh),:lang(ja)]:text-[1.54rem]',
                    )}
                  >
                    <Link
                      data-post-link={post.slug}
                      to='/blog/$slug'
                      params={{ slug: post.slug }}
                      className='hover:underline hover:decoration-orange hover:decoration-1 hover:underline-offset-[.1em]'
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className='max-w-[46ch] text-[clamp(1rem,1.32vw,1.14rem)] leading-[1.58] text-pretty wrap-anywhere text-copy max-[801px]:leading-normal'>
                    {post.lead}
                  </p>
                </div>
              ))}
            </div>

            <div className='mt-[1.9rem] flex flex-wrap items-center justify-between gap-4 max-[1021px]:mt-[1.45rem] max-[1021px]:gap-[.65rem] max-[801px]:gap-2'>
              <Link
                to='/blog/$slug'
                data-post-link={active.slug}
                params={{ slug: active.slug }}
                className={cn(
                  primaryActionStyle,
                  'max-[801px]:px-[.9rem] max-[801px]:text-detail! max-[441px]:min-h-11 max-[441px]:px-[.8rem]!',
                )}
              >
                <BookOpenIcon aria-hidden='true' className='max-[366px]:hidden' />
                {m.blog_read_article()}
              </Link>
              <div className={stepControls}>
                <span className='mr-[.62rem] font-mono text-[.88rem]/[normal] text-muted-foreground max-[721px]:mr-[.18rem] max-[721px]:text-[.8rem] max-[441px]:hidden min-[721px]:max-[801px]:hidden'>
                  <b className='font-[550] text-foreground'>{index + 1}</b> / {featured.length}
                </span>
                <button
                  type='button'
                  data-press=''
                  aria-label={m.blog_prev_post()}
                  title={m.blog_prev_post()}
                  onClick={() => {
                    step(-1)
                  }}
                >
                  <ChevronLeftIcon aria-hidden='true' />
                </button>
                <button
                  type='button'
                  data-press=''
                  aria-label={m.blog_next_post()}
                  title={m.blog_next_post()}
                  onClick={() => {
                    step(1)
                  }}
                >
                  <ChevronRightIcon aria-hidden='true' />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby='archive-title' className={cn(!searching && 'mt-[clamp(3rem,4.6vw,4.5rem)]')}>
        <div className='mb-[1.45rem] flex flex-wrap items-center justify-between gap-4 max-[761px]:mb-[1.1rem] min-[721px]:max-[1021px]:gap-[1.3rem]'>
          <h2
            id='archive-title'
            className='flex items-center gap-[.85rem] text-[clamp(1.7rem,2.3vw,2.05rem)] leading-heading font-heading tracking-heading max-[761px]:gap-[.52rem] max-[761px]:text-[clamp(1.38rem,6.25vw,1.7rem)] max-[761px]:text-balance cjk:tracking-normal'
          >
            {searching ? m.common_search_results() : m.blog_all_posts()}
            <output
              aria-live='polite'
              className='rounded-[6px] bg-muted px-[.46rem] py-[.2rem] font-mono text-[.96rem]/[normal] font-book tracking-subheading text-muted-foreground'
            >
              {visible.length}
            </output>
          </h2>
          <div className={cn('flex min-w-0 flex-wrap items-center gap-[.65rem] max-[761px]:w-full', catalogIcon)}>
            <label className={cn(catalogSearch, 'col-span-full', 'max-[761px]:w-full')}>
              <SearchIcon aria-hidden='true' />
              <input
                className='size-full min-w-0 appearance-none pr-[.9rem] pl-10 outline-none! placeholder:text-muted-foreground max-[761px]:text-base min-[801px]:w-[12.2rem] min-[1021px]:w-[14.7rem]'
                type='search'
                ref={inputRef}
                disabled={!hydrated}
                placeholder={m.blog_search_placeholder()}
                aria-label={m.blog_search_placeholder()}
                value={query}
                onChange={(event) => {
                  setChanged(false)
                  setQuery(event.target.value)
                }}
              />
            </label>
          </div>
        </div>

        {visible.map((post) => (
          <article key={post.slug} className='border-t last:border-b'>
            <Link
              to='/blog/$slug'
              params={{ slug: post.slug }}
              data-post-link={post.slug}
              className='group flex items-center gap-[1.45rem] py-7 max-[1021px]:gap-4 max-[721px]:grid max-[721px]:grid-cols-[auto_1fr] max-[721px]:items-start max-[721px]:gap-x-4 max-[721px]:gap-y-[.65rem] max-[721px]:py-[1.45rem] max-[441px]:gap-x-[.8rem]'
            >
              <PostIcon aria-hidden='true' icon={post.icon} color={post.color} />
              <div className='min-w-0 flex-1'>
                <h3
                  data-post-headline={post.slug}
                  className='text-[clamp(1.13rem,1.55vw,1.42rem)] leading-[1.32] font-[560] tracking-[-.035em] wrap-anywhere decoration-orange decoration-1 underline-offset-5 group-hover:underline group-focus-visible:underline max-[721px]:text-[1.15rem]'
                >
                  {post.title}
                </h3>
                <p className='mt-[.4rem] text-pretty wrap-anywhere text-copy'>{post.lead}</p>
              </div>
              <span className='w-[13%] min-w-fit pl-4 text-body text-copy max-[1021px]:hidden'>{post.label}</span>
              <span className='col-start-2 flex min-w-32 flex-col flex-wrap items-end gap-[.28rem] text-right font-mono text-[.86rem] leading-[1.6] tracking-[-.035em] text-muted-foreground max-[1021px]:text-caption max-[721px]:flex-row max-[721px]:items-center max-[721px]:gap-[.8rem] max-[721px]:text-left'>
                <time className='text-copy' dateTime={post.publishedAt}>
                  {post.date}
                </time>
                <span className="max-[721px]:before:mr-[.8rem] max-[721px]:before:content-['·']">
                  {m.blog_minutes({ minutes: post.minutes })}
                </span>
              </span>
            </Link>
          </article>
        ))}
        {visible.length === 0 && (
          <p className='border-t py-12 text-center'>
            <span>{m.blog_search_no_posts_found()}</span>{' '}
            <button
              type='button'
              className='underline'
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
            >
              {m.blog_reset_posts()}
            </button>
          </p>
        )}
      </section>
    </>
  )
}
