import './reading.css'

import type { PostDetail, PostSummary } from './types'

import { Dialog, DialogContent, DialogTitle } from '@detent/ui/components/dialog'
import { css, cx } from '@detent/ui/css'
import { useHydrated } from '@tanstack/react-router'
import {
  ArrowUpIcon,
  CheckIcon,
  FocusIcon,
  LinkIcon,
  ListIcon,
  MessageSquareTextIcon,
  MinimizeIcon,
} from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { Mdx } from '@/components/mdx'
import { CommentSection } from '@/features/comments/comment-section'
import { useCopyFeedback } from '@/hooks/use-copy-feedback'
import { getLocalizedUrl } from '@/lib/url'
import { m } from '@/paraglide/messages'

import { BlogFooter } from './blog-footer'
import { BlogHeader } from './blog-header'
import { LikeButton, usePostLike } from './like-button'
import { ReadingPreferences, useReadingPreferences } from './reading-preferences'
import { TableOfContents } from './table-of-contents'

type ArticleDetailProps = {
  post: PostDetail
  next?: PostSummary
  previous?: PostSummary
  comment?: string
  reply?: string
}

const readerGrid = css({
  display: 'grid',
  alignItems: 'flex-start',
  justifyContent: 'center',
  columnGap: '[clamp(1.8rem, 3.9vw, 4rem)]',
  gridTemplateColumns: 'clamp(3rem, 5.2vw, 5.5rem) minmax(0, var(--measure)) clamp(13rem, 18.5vw, 16rem)',
  width: '[min(90%, calc(var(--measure) + 26.5rem))]',
  marginInline: 'auto',
  '@media (width < 1251px)': { width: '[89%]' },
  '@media (width < 1041px)': { columnGap: '[4vw]', gridTemplateColumns: '3rem minmax(0, var(--measure))' },
  _mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))', width: '[90%]' },
})

const control = css({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: '0',
  justifyContent: 'center',
  borderRadius: 'lg',
  boxSize: '11',
  color: 'copy',
  _hover: { color: 'foreground', backgroundColor: 'muted' },
  '& > svg': { boxSize: '[1.32rem]' },
})

export function ArticleDetail(props: ArticleDetailProps) {
  const { post, next, previous, comment, reply } = props
  const likes = usePostLike(post.slug)
  const [focus, setFocus] = useState(false)
  const [active, setActive] = useState(post.toc[0]?.url)
  const [reading, setReading] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [percent, setPercent] = useState(0)
  // Keep the panel contents mounted while the dialog animates out.
  const [panel, setPanel] = useState<{ kind: 'outline' | 'preferences'; open: boolean }>({
    kind: 'preferences',
    open: false,
  })
  const previousFocusRef = useRef(false)
  const { copied, copy, showHint, inputProps } = useCopyFeedback(m.studio_copied())
  const articleRef = useRef<HTMLElement>(null)
  const pinnedRef = useRef(false)

  useLayoutEffect(() => {
    pinnedRef.current = focus || panel.open
    if (pinnedRef.current) setHidden(false)
  }, [focus, panel.open])

  const jumpRef = useRef<HTMLElement | null>(null)
  const jumpingRef = useRef(false)
  const endPositionRef = useRef<number | null>(null)
  const markerRef = useRef<{ element: Element; top: number } | null>(null)
  const { size, width, ready } = useReadingPreferences()
  const [header] = useState(() => (import.meta.env.SSR ? null : document.querySelector('#site-shell > header')))
  const hydrated = useHydrated()
  const url = getLocalizedUrl(`/blog/${post.slug}`, post.locale)
  const current = post.toc.find((item) => item.url === active)

  // A saved font size or column width can move the initial fragment after the browser scrolls to it.
  useLayoutEffect(() => {
    if (!ready || !globalThis.location.hash || comment) return

    const target = articleRef.current?.querySelector(':target')
    if (!target) return

    const navigation = performance.getEntriesByType('navigation')[0]
    if (navigation instanceof PerformanceNavigationTiming && navigation.type === 'back_forward') return

    target.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [ready, comment])

  useEffect(() => {
    const body = articleRef.current
    const progress = document.querySelector<HTMLElement>('#reading-progress')
    const title = document.querySelector('#post-head h1')
    const rail = document.querySelector('#reader-rail')
    const mobile = globalThis.matchMedia('(width < 801px)')
    if (!header || !body || !title) return

    const headings = post.toc
      .map((item) => document.querySelector<HTMLElement>(`#${CSS.escape(item.url)}`))
      .filter(Boolean)
    let wasReading = false
    let last = scrollY
    let movement = 0
    let frame = 0
    let jumpTimer: ReturnType<typeof setTimeout> | undefined

    function finishJump() {
      jumpingRef.current = false
      clearTimeout(jumpTimer)
    }

    function update() {
      if (!header || !body || !title) return

      const bar = header.clientHeight
      const top = (mobile.matches && rail ? rail : title).getBoundingClientRect().bottom
      const end = body.getBoundingClientRect().bottom
      const isReading = top <= bar && end > bar
      const result = Math.min(1, Math.max(0, scrollY / Math.max(1, scrollY + end - innerHeight + 24)))
      const value = Math.floor(result * 100)
      const cutoff = Math.max(bar + 40, innerHeight * 0.24)
      const chapter =
        result === 1 ? headings.at(-1) : headings.findLast((heading) => heading.getBoundingClientRect().top <= cutoff)

      progress?.style.setProperty('--progress', String(value / 100))
      setPercent(value)
      setReading(isReading)
      setActive(chapter?.id ?? post.toc[0]?.url)

      if (jumpingRef.current) {
        clearTimeout(jumpTimer)
        jumpTimer = setTimeout(finishJump, 160)
      }

      const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight))
      const delta = y - last
      last = y
      movement = movement * delta < 0 ? delta : movement + delta

      const pinned =
        pinnedRef.current ||
        jumpingRef.current ||
        header.querySelector(':focus-visible') ||
        document.querySelector('[role=dialog]')
      if (!wasReading || !isReading || pinned || movement <= -8) {
        movement = 0
        setHidden(false)
      } else if (movement >= 84) setHidden(true)

      wasReading = isReading
    }

    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    const observer = new ResizeObserver(schedule)
    observer.observe(body)
    if (rail) observer.observe(rail)
    update()
    globalThis.addEventListener('scroll', schedule, { passive: true })
    globalThis.addEventListener('resize', schedule)
    header.addEventListener('focusin', schedule)
    globalThis.addEventListener('wheel', finishJump, { passive: true })
    globalThis.addEventListener('touchstart', finishJump, { passive: true })
    globalThis.addEventListener('keydown', finishJump)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      clearTimeout(jumpTimer)
      header.removeEventListener('focusin', schedule)
      globalThis.removeEventListener('wheel', finishJump)
      globalThis.removeEventListener('touchstart', finishJump)
      globalThis.removeEventListener('keydown', finishJump)
      globalThis.removeEventListener('scroll', schedule)
      globalThis.removeEventListener('resize', schedule)
    }
  }, [header, post.toc])

  const capturePosition = useCallback(() => {
    const article = articleRef.current
    if (!article || scrollY < 12) return

    const toolbar = header?.clientHeight ?? 0
    const blocks = [...article.querySelectorAll('h2,h3,p,li,pre .line,[data-video],[data-file-tree],[data-repository]')]
    const heading = blocks.find((block) => {
      const top = block.getBoundingClientRect().top
      return block.tagName === 'H2' && top >= toolbar - 1 && top < toolbar + 65
    })
    const element =
      heading ??
      blocks.find((block) => block.getBoundingClientRect().bottom > Math.max(toolbar + 45, innerHeight * 0.33))

    if (element) {
      const top = element.getBoundingClientRect().top
      markerRef.current = { element, top: heading ? Math.max(top, toolbar + 18) : top }
    } else if (!focus) {
      endPositionRef.current = document.documentElement.scrollHeight - scrollY
    }
  }, [header, focus])

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
      )
        return
      if (
        document.querySelector('[role=dialog],[role=alertdialog],[role=menu]') ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable || event.target.closest('input,textarea,select,[role=tree],[data-video]')))
      )
        return

      if (event.key.toLowerCase() === 'f' || (event.key === 'Escape' && focus)) {
        event.preventDefault()
        capturePosition()
        setFocus((value) => !value)
      }
    }

    globalThis.addEventListener('nl.reader', capturePosition)
    globalThis.addEventListener('keydown', shortcut)
    return () => {
      globalThis.removeEventListener('nl.reader', capturePosition)
      globalThis.removeEventListener('keydown', shortcut)
    }
  }, [focus, capturePosition])

  // Preserve the first visible block across focus, column and font changes.
  useLayoutEffect(() => {
    const position = markerRef.current
    const atEnd = articleRef.current && articleRef.current.getBoundingClientRect().bottom <= innerHeight + 1
    if (!focus && endPositionRef.current !== null && (atEnd || !position)) {
      globalThis.scrollTo({ top: document.documentElement.scrollHeight - endPositionRef.current, behavior: 'instant' })
    } else if (position?.element.isConnected) {
      globalThis.scrollBy({ top: position.element.getBoundingClientRect().top - position.top, behavior: 'instant' })
    }

    if (previousFocusRef.current !== focus) {
      previousFocusRef.current = focus
      const controls = document.querySelectorAll<HTMLButtonElement>(
        ':is(#reader-bar, #reader-rail) [aria-keyshortcuts="f"]',
      )
      const visible = [...controls].find((control) => control.getClientRects().length > 0)
      visible?.focus({ preventScroll: true })
    }

    if (!focus) endPositionRef.current = null
    markerRef.current = null
  }, [focus, size, width])

  const copyAction = (
    <button
      className={control}
      type='button'
      data-tip={copied ? m.studio_copied() : m.common_copy_url()}
      {...inputProps}
      data-copied={showHint}
      aria-label={copied ? m.studio_copied() : m.common_copy_url()}
      onClick={() => {
        void copy(url)
      }}
    >
      {copied ? <CheckIcon aria-hidden='true' /> : <LinkIcon aria-hidden='true' />}
    </button>
  )
  const focusAction = (
    <button
      className={cx(
        control,
        focus &&
          css({
            _desktop: {
              gap: '2',
              borderColor: 'var(--edge)',
              borderWidth: '1px',
              width: 'auto',
              height: '[2.4rem]',
              paddingInline: '[.8rem]',
              fontSize: '[.9rem]',
              fontWeight: 'medium',
              letterSpacing: 'label',
              backgroundColor: 'panel',
              '& > svg': { boxSize: '[1.12rem]' },
            },
          }),
      )}
      type='button'
      data-tip={focus ? undefined : m.blog_focus_mode()}
      aria-label={focus ? m.blog_exit_focus() : m.blog_focus_mode()}
      aria-keyshortcuts='f'
      onClick={() => {
        capturePosition()
        setFocus(!focus)
      }}
    >
      {focus ? (
        <>
          <MinimizeIcon aria-hidden='true' />
          <span className={css({ _mobile: { display: 'none' } })}>{m.blog_exit_focus()}</span>
          <kbd
            className={css({
              borderRadius: 'sm',
              borderWidth: '1px',
              paddingInline: '[.3rem]',
              paddingBlock: '[.1rem]',
              color: 'muted-foreground',
              fontFamily: 'mono',
              fontSize: '[.8rem]',
              fontWeight: 'normal',
              lineHeight: 'normal',
              _mobile: { display: 'none' },
            })}
          >
            Esc
          </kbd>
        </>
      ) : (
        <FocusIcon aria-hidden='true' />
      )}
    </button>
  )
  const preferences = (
    <button
      className={cx(control, css({ fontSize: '[1.05rem]', fontWeight: 'emphasis', letterSpacing: 'tight' }))}
      type='button'
      data-tip={m.blog_preferences()}
      aria-haspopup='dialog'
      aria-label={`Aa · ${m.blog_preferences()}`}
      onClick={() => {
        setPanel({ kind: 'preferences', open: true })
      }}
    >
      Aa
    </button>
  )

  return (
    <div style={{ '--measure': `${width}rem`, '--reading-size': `${size / 16}rem` }}>
      {hydrated &&
        header &&
        createPortal(
          <div
            className={css(
              {
                display: 'flex',
                insetInline: '0',
                position: 'absolute',
                top: '0',
                gap: '0.5',
                alignItems: 'center',
                minWidth: '0',
                height: 'full',
                marginInline: 'auto',
                paddingInline: '[5%]',
                color: 'copy',
              },
              !focus && {
                _mobile: { right: '[calc(5% + 46px)]', paddingRight: '0' },
                _desktop: {
                  top: '[100%]',
                  borderBottomWidth: '1px',
                  height: '[3.8125rem]',
                  backgroundColor: 'background',
                },
                '@media (width >= 1041px)': { display: 'none' },
              },
              !reading && !focus && { _mobile: { display: 'none' } },
              {
                _desktop: { gap: '[.45rem]', paddingInline: '0' },
                '@media (801px <= width < 1251px)': { width: '[89%]' },
                '@media (width >= 1251px)': { width: '[min(84%, 1180px)]' },
              },
            )}
            id='reader-bar'
            data-reading={focus || reading}
            data-quiet={focus}
            data-hidden={hidden && !focus && reading}
          >
            <button
              type='button'
              aria-label={current ? `${m.blog_outline()} · ${current.title}` : m.blog_outline()}
              aria-haspopup='dialog'
              className={css({
                display: 'flex',
                flex: '1',
                gap: '[.62rem]',
                alignItems: 'center',
                minWidth: '0',
                height: '11',
                marginRight: '[.38rem]',
                color: 'foreground',
                fontSize: '[.95rem]',
                fontWeight: 'emphasis',
                letterSpacing: '[-.026em]',
                _desktop: { color: 'copy', letterSpacing: 'interface' },
              })}
              onClick={() => {
                setPanel({ kind: 'outline', open: true })
              }}
            >
              <ListIcon aria-hidden='true' className={css({ flexShrink: '0', boxSize: '[1.23rem]', color: 'copy' })} />
              <span className={css({ _mobile: { display: 'none' } })}>{m.blog_outline()}</span>
              <span className={css({ truncate: true, _desktop: { display: 'none' } })}>
                {current?.title ?? m.blog_outline()}
              </span>
            </button>
            <span
              className={css({ fontFamily: 'mono', fontSize: 'sm', lineHeight: 'sm', _mobile: { display: 'none' } })}
            >
              {percent}%
            </span>
            {!focus && <div className={css({ display: 'contents', _desktop: { display: 'none' } })}>{focusAction}</div>}
            <div className={css({ display: 'contents' }, !focus && { _desktop: { display: 'none' } })}>
              {preferences}
            </div>
            {focus && focusAction}
          </div>,
          header,
        )}

      <BlogHeader post={post} likes={likes.query.data ? likes.query.data.likes + likes.draft : undefined} />

      <div
        id='reader-grid'
        data-wide={width === 51}
        className={cx(
          readerGrid,
          css({ paddingTop: '[clamp(2.75rem, 4.15vw, 4rem)]', _mobile: { paddingTop: '[.8rem]' } }),
        )}
      >
        <aside
          id='reader-rail'
          data-docked={reading || focus}
          className={css({
            display: 'flex',
            position: 'sticky',
            top: '[calc(var(--bar) + 2.25rem)]',
            gap: '[.32rem]',
            alignItems: 'center',
            flexDirection: 'column',
            color: 'copy',
            justifySelf: 'flex-start',
            '@media (width < 1041px)': { top: '[calc(var(--bar) + 6rem)]' },
            _mobile: {
              position: 'static',
              gap: '[1vw]',
              flexDirection: 'row',
              width: '[calc(100% + 1.25rem)]',
              marginBottom: '[1.38rem]',
              justifySelf: 'center',
            },
          })}
        >
          <LikeButton state={likes} />
          <a
            href='#comments'
            className={control}
            data-tip={m.common_labels_comments()}
            aria-label={m.common_labels_comments()}
          >
            <MessageSquareTextIcon aria-hidden='true' />
          </a>
          {copyAction}
          <span
            className={css({
              width: '[1.4rem]',
              height: 'px',
              marginBlock: '[.55rem]',
              backgroundColor: 'var(--edge)',
              _mobile: { display: 'none' },
            })}
          />
          <button
            type='button'
            className={cx(control, css({ marginLeft: 'auto', _desktop: { display: 'none' } }))}
            aria-label={m.blog_outline()}
            aria-haspopup='dialog'
            data-tip={m.blog_outline()}
            onClick={() => {
              setPanel({ kind: 'outline', open: true })
            }}
          >
            <ListIcon aria-hidden='true' />
          </button>
          {focusAction}
          {preferences}
        </aside>

        <article lang={post.locale} id='post-body' ref={articleRef} className={css({ minWidth: '0' })}>
          <Mdx code={post.code} />
        </article>

        <aside
          id='reader-outline'
          className={css({
            position: 'sticky',
            top: '[calc(var(--bar) + 2.25rem)]',
            maxHeight: '[calc(100dvh - var(--bar) - 3.5rem)]',
            marginInline: '[-0.38rem]',
            marginBlock: '[-0.35rem]',
            paddingInline: '[.38rem]',
            paddingBlock: '[.35rem]',
            overflow: 'auto',
            scrollbarWidth: 'thin',
            '@media (width < 1041px)': { display: 'none' },
          })}
        >
          <TableOfContents toc={post.toc} active={active} percent={percent} />
        </aside>
      </div>

      <div id='reader-ending' data-wide={width === 51} className={readerGrid}>
        <div
          className={css({
            gridColumnStart: '2',
            minWidth: '0',
            paddingBottom: '20',
            _mobile: { gridColumnStart: '1', paddingBottom: '14' },
          })}
        >
          <BlogFooter
            post={post}
            next={next}
            previous={previous}
            inputProps={inputProps}
            copied={Boolean(copied)}
            onCopy={async () => {
              await copy(url)
            }}
          />
          <CommentSection slug={post.slug} highlightedCommentId={comment} highlightedReplyId={reply} />
          <div
            className={css({
              display: 'flex',
              justifyContent: 'flex-end',
              borderTopWidth: '1px',
              paddingTop: '[1.35rem]',
              color: 'copy',
              fontSize: '[.94rem]',
            })}
          >
            <a
              href='#main-content'
              className={css({
                display: 'flex',
                gap: '2',
                alignItems: 'center',
                _hover: {
                  color: 'foreground',
                  textDecorationColor: 'var(--orange)',
                  textUnderlineOffset: '.23em',
                  textDecorationLine: 'underline',
                },
                _mobile: { minHeight: '11', marginBlock: '[min(0px, calc(.5lh - 1.375rem))]' },
              })}
            >
              {m.blog_back_top()}
              <ArrowUpIcon aria-hidden='true' className={css({ boxSize: '[1.15rem]' })} />
            </a>
          </div>
        </div>
      </div>

      <Dialog
        open={panel.open}
        onOpenChangeComplete={(open) => {
          if (!open && jumpRef.current) {
            const heading = jumpRef.current
            heading.tabIndex = -1
            history.replaceState(history.state, '', `#${encodeURIComponent(heading.id)}`)
            heading.scrollIntoView({ block: 'start', behavior: 'instant' })
            heading.focus({ preventScroll: true })
            jumpRef.current = null
          }
        }}
        onOpenChange={(open) => {
          setPanel({ ...panel, open })
        }}
      >
        <DialogContent
          variant='panel'
          id='reader-panel'
          className={css({
            gap: '[1.1rem]',
            borderRadius: '2xl',
            borderWidth: '1px',
            maxWidth: '[none]',
            width: '[min(92%, 25rem)]',
            maxHeight: '[88dvh]',
            paddingInline: '[1.55rem]',
            paddingBottom: '[1.6rem]',
            paddingTop: '[1.45rem]',
            fontSize: 'md',
            lineHeight: 'body',
            backgroundColor: 'background',
            overflow: 'auto',
            overscrollBehavior: 'contain',
            _mobile: {
              bottom: '0',
              top: 'auto',
              translate: '[-50% 0]',
              gap: '4',
              borderBottomLeftRadius: 'none',
              borderBottomRightRadius: 'none',
              borderTopLeftRadius: '[22px]',
              borderTopRightRadius: '[22px]',
              width: '[min(100%, 36rem)]',
              maxHeight: '[85dvh]',
              paddingInline: '[5vw]',
              paddingBottom: '[calc(1.4rem + env(safe-area-inset-bottom))]',
              paddingTop: '[1.3rem]',
            },
            sm: { maxWidth: '[none]' },
          })}
        >
          <DialogTitle
            className={css({
              display: 'flex',
              alignItems: 'center',
              minHeight: '10',
              marginTop: '[-0.3rem]',
              paddingRight: '10',
              fontSize: '[1.35rem]',
              fontWeight: 'heading',
              letterSpacing: 'heading',
              lineHeight: 'body',
              _mobile: { minHeight: '11', marginTop: '[-0.1rem]', fontSize: '[1.22rem]', letterSpacing: 'subheading' },
            })}
          >
            {{ outline: m.blog_outline, preferences: m.blog_preferences }[panel.kind]()}
          </DialogTitle>
          {panel.kind === 'outline' && (
            <TableOfContents
              toc={post.toc}
              active={active}
              percent={percent}
              onSelect={(heading) => {
                jumpRef.current = heading
                jumpingRef.current = true
                setPanel({ ...panel, open: false })
              }}
            />
          )}
          {panel.kind === 'preferences' && <ReadingPreferences />}
        </DialogContent>
      </Dialog>
    </div>
  )
}
