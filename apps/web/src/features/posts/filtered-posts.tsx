import './blog.css'

import type { PostSummary } from './types'

import { css, cx } from '@detent/ui/css'
import { Link, useHydrated } from '@tanstack/react-router'
import { BookOpenIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import * as z from 'zod'

import { primaryActionStyle } from '@/components/action-styles'
import { catalogIcon, catalogSearch, stepControls } from '@/features/pages/info-layout'
import { useCatalogSearch } from '@/features/pages/use-catalog-search'
import { useDeviceEntry } from '@/features/pages/use-device-entry'
import { devices } from '@/lib/devices'
import { normalizeSearch, searchScore } from '@/lib/search'
import { m } from '@/paraglide/messages'

import { Cartridge, postEdition, PostIcon } from './cartridge'

const archive = z.object({
  slug: z.string().optional(),
  query: z.string(),
})

export function FilteredPosts(props: { posts: PostSummary[] }) {
  const { posts } = props
  const hydrated = useHydrated()
  const featureRef = useRef<HTMLElement>(null)
  const list = useMemo(() => posts.map((post) => ({ ...post, ...postEdition(post) })), [posts])
  const featured = list.slice(0, 4)
  const { initial, inputRef, query: search, searching, setQuery } = useCatalogSearch('nl.blog.locale', archive, capture)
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

  const terms = normalizeSearch(search)
  const visible = searching ? list.filter((post) => searchScore(post, terms) > 0) : list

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
          className={css({
            display: 'grid',
            alignItems: 'center',
            borderColor: 'var(--edge)',
            borderRadius: '[18px]',
            borderWidth: '1px',
            backgroundImage:
              '[linear-gradient(112deg in oklab, {colors.card}, color-mix(in srgb, {colors.background} 62%, {colors.card}))]',
            overflow: 'hidden',
            '@media (width < 721px)': {
              backgroundImage:
                '[linear-gradient(to bottom in oklab, {colors.card}, color-mix(in srgb, {colors.background} 65%, {colors.card}))]',
            },
            '@media (width >= 721px)': { gridTemplateColumns: '45% minmax(0, 1fr)' },
            '@media (width >= 1021px)': { gridTemplateColumns: '49% minmax(0, 1fr)' },
          })}
        >
          <div
            className={css({
              display: 'grid',
              position: 'relative',
              alignSelf: 'stretch',
              isolation: 'isolate',
              placeItems: 'center',
              _before: {
                zIndex: '[calc(1 * -1)]',
                inset: '0',
                position: 'absolute',
                backgroundPosition: 'center',
                backgroundImage:
                  '[radial-gradient(circle, color-mix(in srgb, {colors.foreground} 13%, transparent) .9px, transparent 1px)]',
                backgroundSize: '16px 16px',
                content: '""',
              },
              _after: {
                position: 'absolute',
                left: '[1.35rem]',
                top: '[1.2rem]',
                width: '10',
                height: '1.5',
                backgroundImage: '[repeating-linear-gradient(110deg, var(--detail) 0 1.5px, transparent 1.5px 5px)]',
                content: '""',
              },
              '@media (width < 721px)': {
                _before: { maskImage: '[linear-gradient(to bottom, black 0%, transparent)]', content: '""' },
              },
              '@media (width >= 721px)': {
                _before: { maskImage: '[linear-gradient(to right, black 36%, transparent)]', content: '""' },
              },
            })}
          >
            <div
              data-cartridge-control=''
              className={css({
                position: 'relative',
                width: '[94%]',
                '@media (width < 721px)': { width: '[min(98%, 23.5rem)]' },
                '@media (width >= 721px)': { '@media (width < 1021px)': { width: '[99%]' } },
              })}
            >
              <Cartridge post={active} />
              <button
                type='button'
                onClick={() => {
                  step(1)
                }}
                aria-label={`${devices.nl02.code} · ${m.blog_next_post()} · ${active.lines.join(' ')} ${active.stamp}`}
                title={m.blog_next_post()}
                className={css({
                  inset: '0',
                  position: 'absolute',
                  borderRadius: 'dialog',
                  boxSize: 'full',
                  _focusVisible: {
                    outlineOffset: '[-16px]',
                    outlineWidth: '2px',
                    outlineStyle: 'solid',
                  },
                })}
              />
            </div>
          </div>

          <div
            className={css({
              minWidth: '0',
              paddingBlock: '[clamp(2rem, 3vw, 3.25rem)]',
              paddingLeft: '[2%]',
              paddingRight: '[clamp(2.2rem, 4vw, 4rem)]',
              '@media (width < 721px)': { padding: '[0 1.4rem 1.55rem]' },
              '@media (width < 441px)': { paddingInline: '[1.15rem]', paddingBottom: '[1.35rem]' },
              '@media (width < 366px)': { paddingInline: '[.95rem]' },
              '@media (width >= 721px)': {
                '@media (width < 1021px)': { padding: '[1.8rem 1.8rem 1.8rem 2%]' },
                _mobile: { paddingRight: '[1.35rem]' },
              },
            })}
          >
            <div
              className={css({ display: 'grid', gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' })}
              aria-live='polite'
              aria-atomic='true'
            >
              {featured.map((post) => (
                <div
                  key={post.slug}
                  aria-hidden={active !== post}
                  className={css({
                    alignSelf: 'center',
                    gridColumnStart: '1',
                    minWidth: '0',
                    gridRowStart: '1',
                    '&[aria-hidden=true]': { visibility: 'hidden' },
                  })}
                >
                  <div
                    className={css({
                      display: 'flex',
                      alignItems: 'center',
                      columnGap: '[.78rem]',
                      rowGap: '[.22rem]',
                      color: 'muted-foreground',
                      fontFamily: 'mono',
                      fontSize: '[.86rem]',
                      letterSpacing: '[-.035em]',
                      lineHeight: '[1.6]',
                      flexWrap: 'wrap',
                      '@media (width < 1021px)': { gap: '[.55rem]', fontSize: 'caption' },
                      '@media (width < 481px)': { rowGap: '[.28rem]' },
                    })}
                  >
                    <span
                      className={css({
                        display: 'flex',
                        gap: '[.55rem]',
                        alignItems: 'center',
                        color: 'foreground',
                        fontFamily: 'sans',
                        fontSize: '[.94rem]',
                        fontWeight: '[550]',
                        letterSpacing: 'label',
                        lineHeight: 'normal',
                        _before: {
                          borderRadius: 'xs',
                          boxSize: '[.52rem]',
                          backgroundColor: 'var(--orange)',
                          content: '""',
                        },
                        _after: {
                          width: 'px',
                          height: '3.5',
                          marginLeft: '1',
                          backgroundColor: 'var(--edge)',
                          content: '""',
                        },
                        _mobile: { fontSize: '[.85rem]' },
                        '@media (width < 481px)': { flexBasis: 'full', _after: { display: 'none', content: '""' } },
                        '@media (width < 366px)': { fontSize: '[.83rem]' },
                      })}
                    >
                      {post.label}
                    </span>
                    <time dateTime={post.publishedAt}>{post.date}</time>
                    <span
                      className={css({
                        _before: { marginRight: '[.78rem]', content: "'·'" },
                        '@media (width < 1021px)': { _before: { marginRight: '[.55rem]' } },
                        '@media (width < 366px)': { display: 'none' },
                      })}
                    >
                      {m.blog_minutes({ minutes: post.minutes })}
                    </span>
                  </div>
                  <h2
                    data-post-headline={post.slug}
                    className={css({
                      marginBottom: '[.92rem]',
                      marginTop: '[1.08rem]',
                      textWrap: 'balance',
                      fontSize: '[clamp(2.1rem, 3.38vw, 3.1rem)]',
                      fontWeight: 'heading',
                      letterSpacing: '[-.046em]',
                      lineHeight: '[1.105]',
                      overflowWrap: 'anywhere',
                      '@media (width < 721px)': {
                        marginBlock: '[.7rem]',
                        fontSize: '[clamp(1.65rem, 6.65vw, 2.12rem)]',
                        '&:is(:lang(zh), :lang(ja))': { fontSize: '[1.54rem]' },
                      },
                      '@media (width >= 721px)': {
                        '@media (width < 1021px)': { fontSize: '[clamp(1.83rem, 3.55vw, 2.3rem)]' },
                      },
                      '&:is(:lang(zh), :lang(ja))': {
                        fontSize: '[clamp(1.85rem, 2.94vw, 2.68rem)]',
                        letterSpacing: 'interface',
                        lineHeight: '[1.24]',
                      },
                    })}
                  >
                    <Link
                      data-post-link={post.slug}
                      to='/blog/$slug'
                      params={{ slug: post.slug }}
                      className={css({
                        _hover: {
                          textDecorationColor: 'var(--orange)',
                          textDecorationThickness: '1px',
                          textUnderlineOffset: '.1em',
                          textDecorationLine: 'underline',
                        },
                      })}
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p
                    className={css({
                      maxWidth: '[46ch]',
                      color: 'copy',
                      textWrap: 'pretty',
                      fontSize: '[clamp(1rem, 1.32vw, 1.14rem)]',
                      lineHeight: '[1.58]',
                      overflowWrap: 'anywhere',
                      _mobile: { lineHeight: 'body' },
                    })}
                  >
                    {post.lead}
                  </p>
                </div>
              ))}
            </div>

            <div
              className={css({
                display: 'flex',
                gap: '4',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: '[1.9rem]',
                flexWrap: 'wrap',
                '@media (width < 1021px)': { gap: '[.65rem]', marginTop: '[1.45rem]' },
                _mobile: { gap: '2' },
              })}
            >
              <Link
                to='/blog/$slug'
                data-post-link={active.slug}
                params={{ slug: active.slug }}
                className={cx(
                  primaryActionStyle,
                  css({
                    _mobile: { paddingInline: '[.9rem]', fontSize: '[.9rem]' },
                    '@media (width < 441px)': { minHeight: '11', paddingInline: '[.8rem]' },
                  }),
                )}
              >
                <BookOpenIcon aria-hidden='true' className={css({ '@media (width < 366px)': { display: 'none' } })} />
                {m.blog_read_article()}
              </Link>
              <div className={stepControls}>
                <span
                  className={css({
                    marginRight: '[.62rem]',
                    color: 'muted-foreground',
                    fontFamily: 'mono',
                    fontSize: '[.88rem]',
                    lineHeight: 'normal',
                    '@media (width < 721px)': { marginRight: '[.18rem]', fontSize: '[.8rem]' },
                    '@media (width < 441px)': { display: 'none' },
                    '@media (width >= 721px)': { _mobile: { display: 'none' } },
                  })}
                >
                  <b className={css({ color: 'foreground', fontWeight: '[550]' })}>{index + 1}</b> / {featured.length}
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

      <section
        aria-labelledby='archive-title'
        className={searching ? undefined : css({ marginTop: '[clamp(3rem, 4.6vw, 4.5rem)]' })}
      >
        <div
          className={css({
            display: 'flex',
            gap: '4',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '[1.45rem]',
            flexWrap: 'wrap',
            '@media (width < 761px)': { marginBottom: '[1.1rem]' },
            '@media (width >= 721px)': { '@media (width < 1021px)': { gap: '[1.3rem]' } },
          })}
        >
          <h2
            id='archive-title'
            className={css({
              display: 'flex',
              gap: '[.85rem]',
              alignItems: 'center',
              fontSize: '[clamp(1.7rem, 2.3vw, 2.05rem)]',
              fontWeight: 'heading',
              letterSpacing: 'heading',
              lineHeight: 'heading',
              _cjk: { letterSpacing: 'normal' },
              '@media (width < 761px)': {
                gap: '[.52rem]',
                textWrap: 'balance',
                fontSize: '[clamp(1.38rem, 6.25vw, 1.7rem)]',
              },
            })}
          >
            {searching ? m.common_search_results() : m.blog_all_posts()}
            <output
              aria-live='polite'
              className={css({
                borderRadius: '[6px]',
                paddingInline: '[.46rem]',
                paddingBlock: '[.2rem]',
                color: 'muted-foreground',
                fontFamily: 'mono',
                fontSize: '[.96rem]',
                fontWeight: 'book',
                letterSpacing: 'subheading',
                lineHeight: 'normal',
                backgroundColor: 'muted',
              })}
            >
              {visible.length}
            </output>
          </h2>
          <div
            className={cx(
              css({
                display: 'flex',
                gap: '[.65rem]',
                alignItems: 'center',
                minWidth: '0',
                flexWrap: 'wrap',
                '@media (width < 761px)': { width: 'full' },
              }),
              catalogIcon,
            )}
          >
            <label
              className={cx(catalogSearch, css({ gridColumn: '1 / -1', '@media (width < 761px)': { width: 'full' } }))}
            >
              <SearchIcon aria-hidden='true' />
              <input
                className={css({
                  appearance: 'none',
                  boxSize: 'full',
                  minWidth: '0',
                  paddingLeft: '10',
                  paddingRight: '[.9rem]',
                  outlineStyle: 'none',
                  _placeholder: { color: 'muted-foreground' },
                  '@media (width < 761px)': { fontSize: 'md', lineHeight: 'body' },
                  _desktop: { width: '[12.2rem]' },
                  '@media (width >= 1021px)': { width: '[14.7rem]' },
                })}
                type='search'
                ref={inputRef}
                placeholder={m.blog_search_placeholder()}
                aria-label={m.blog_search_placeholder()}
                value={search}
                onChange={(event) => {
                  setChanged(false)
                  setQuery(event.target.value)
                }}
              />
            </label>
          </div>
        </div>

        {visible.map((post) => (
          <article key={post.slug} className={css({ borderTopWidth: '1px', _last: { borderBottomWidth: '1px' } })}>
            <Link
              to='/blog/$slug'
              params={{ slug: post.slug }}
              data-post-link={post.slug}
              className={cx(
                'group',
                css({
                  display: 'flex',
                  gap: '[1.45rem]',
                  alignItems: 'center',
                  paddingBlock: '7',
                  '@media (width < 1021px)': { gap: '4' },
                  '@media (width < 721px)': {
                    display: 'grid',
                    alignItems: 'flex-start',
                    columnGap: '4',
                    gridTemplateColumns: 'auto 1fr',
                    rowGap: '[.65rem]',
                    paddingBlock: '[1.45rem]',
                  },
                  '@media (width < 441px)': { columnGap: '[.8rem]' },
                }),
              )}
            >
              <PostIcon aria-hidden='true' icon={post.icon} color={post.color} />
              <div className={css({ flex: '1', minWidth: '0' })}>
                <h3
                  data-post-headline={post.slug}
                  className={css({
                    fontSize: '[clamp(1.13rem, 1.55vw, 1.42rem)]',
                    fontWeight: '[560]',
                    letterSpacing: '[-.035em]',
                    lineHeight: '[1.32]',
                    textDecorationColor: 'var(--orange)',
                    textDecorationThickness: '1px',
                    textUnderlineOffset: '5px',
                    overflowWrap: 'anywhere',
                    _groupHover: { textDecorationLine: 'underline' },
                    ':where(.group):focus-visible &': { textDecorationLine: 'underline' },
                    '@media (width < 721px)': { fontSize: '[1.15rem]' },
                  })}
                >
                  {post.title}
                </h3>
                <p
                  className={css({ marginTop: '[.4rem]', color: 'copy', textWrap: 'pretty', overflowWrap: 'anywhere' })}
                >
                  {post.lead}
                </p>
              </div>
              <span
                className={css({
                  minWidth: 'fit',
                  width: '[13%]',
                  paddingLeft: '4',
                  color: 'copy',
                  fontSize: '[.95rem]',
                  '@media (width < 1021px)': { display: 'none' },
                })}
              >
                {post.label}
              </span>
              <span
                className={css({
                  display: 'flex',
                  gap: '[.28rem]',
                  alignItems: 'flex-end',
                  flexDirection: 'column',
                  gridColumnStart: '2',
                  minWidth: '32',
                  color: 'muted-foreground',
                  fontFamily: 'mono',
                  fontSize: '[.86rem]',
                  letterSpacing: '[-.035em]',
                  lineHeight: '[1.6]',
                  textAlign: 'right',
                  flexWrap: 'wrap',
                  '@media (width < 1021px)': { fontSize: 'caption' },
                  '@media (width < 721px)': {
                    gap: '[.8rem]',
                    alignItems: 'center',
                    flexDirection: 'row',
                    textAlign: 'left',
                  },
                })}
              >
                <time className={css({ color: 'copy' })} dateTime={post.publishedAt}>
                  {post.date}
                </time>
                <span
                  className={css({ '@media (width < 721px)': { _before: { marginRight: '[.8rem]', content: "'·'" } } })}
                >
                  {m.blog_minutes({ minutes: post.minutes })}
                </span>
              </span>
            </Link>
          </article>
        ))}
        {visible.length === 0 && (
          <p className={css({ borderTopWidth: '1px', paddingBlock: '12', textAlign: 'center' })}>
            <span>{m.blog_search_no_posts_found()}</span>{' '}
            <button
              type='button'
              className={css({ textDecorationLine: 'underline' })}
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
