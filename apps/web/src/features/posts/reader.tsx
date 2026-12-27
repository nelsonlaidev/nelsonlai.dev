import './reading.css'

import type { PostDetail, PostSummary } from './types'

import { cn } from '@nelsonlaidev/ui/cn'
import { Dialog, DialogContent, DialogTitle } from '@nelsonlaidev/ui/components/dialog'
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

const readerGrid = cn(
  'mx-auto grid w-[min(90%,calc(var(--measure)+26.5rem))] items-start justify-center',
  'grid-cols-[clamp(3rem,5.2vw,5.5rem)_minmax(0,var(--measure))_clamp(13rem,18.5vw,16rem)] gap-x-[clamp(1.8rem,3.9vw,4rem)]',
  'max-[1251px]:w-[89%] max-[1041px]:grid-cols-[3rem_minmax(0,var(--measure))] max-[1041px]:gap-x-[4vw]',
  'max-[801px]:w-[90%] max-[801px]:grid-cols-1',
)

const control =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-copy hover:bg-muted hover:text-foreground [&>svg]:size-[1.32rem]'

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
      className={cn(
        control,
        focus &&
          'min-[801px]:h-[2.4rem] min-[801px]:w-auto min-[801px]:gap-2 min-[801px]:border min-[801px]:border-edge min-[801px]:bg-panel min-[801px]:px-[.8rem] min-[801px]:text-detail min-[801px]:font-medium min-[801px]:tracking-label min-[801px]:[&>svg]:size-[1.12rem]',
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
          <span className='max-[801px]:hidden'>{m.blog_exit_focus()}</span>
          <kbd className='rounded-sm border px-[.3rem] py-[.1rem] font-mono text-[.8rem]/[normal] font-normal text-muted-foreground max-[801px]:hidden'>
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
      className={cn(control, 'text-[1.05rem] font-emphasis tracking-tight')}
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
            className={cn(
              'absolute inset-x-0 top-0 mx-auto flex h-full min-w-0 items-center gap-0.5 px-[5%] text-copy',
              !focus &&
                'max-[801px]:right-[calc(5%+46px)] max-[801px]:pr-0 min-[801px]:top-full min-[801px]:h-15.25 min-[801px]:border-b min-[801px]:bg-background min-[1041px]:hidden',
              !reading && !focus && 'max-[801px]:hidden',
              'min-[801px]:w-[min(84%,1180px)] min-[801px]:gap-[.45rem] min-[801px]:px-0 min-[801px]:max-[1251px]:w-[89%]',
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
              className='mr-[.38rem] flex h-11 min-w-0 flex-1 items-center gap-[.62rem] text-body font-emphasis tracking-[-.026em] text-foreground min-[801px]:tracking-interface min-[801px]:text-copy'
              onClick={() => {
                setPanel({ kind: 'outline', open: true })
              }}
            >
              <ListIcon aria-hidden='true' className='size-[1.23rem] shrink-0 text-copy' />
              <span className='max-[801px]:hidden'>{m.blog_outline()}</span>
              <span className='truncate min-[801px]:hidden'>{current?.title ?? m.blog_outline()}</span>
            </button>
            <span className='font-mono text-sm max-[801px]:hidden'>{percent}%</span>
            {!focus && <div className='contents min-[801px]:hidden'>{focusAction}</div>}
            <div className={cn('contents', !focus && 'min-[801px]:hidden')}>{preferences}</div>
            {focus && focusAction}
          </div>,
          header,
        )}

      <BlogHeader post={post} likes={likes.query.data ? likes.query.data.likes + likes.draft : undefined} />

      <div
        id='reader-grid'
        data-wide={width === 51}
        className={cn(readerGrid, 'pt-[clamp(2.75rem,4.15vw,4rem)] max-[801px]:pt-[.8rem]')}
      >
        <aside
          id='reader-rail'
          data-docked={reading || focus}
          className='sticky top-[calc(var(--bar)+2.25rem)] flex flex-col items-center gap-[.32rem] justify-self-start text-copy max-[1041px]:top-[calc(var(--bar)+6rem)] max-[801px]:static max-[801px]:mb-[1.38rem] max-[801px]:w-[calc(100%+1.25rem)] max-[801px]:flex-row max-[801px]:gap-[1vw] max-[801px]:justify-self-center'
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
          <span className='my-[.55rem] h-px w-[1.4rem] bg-edge max-[801px]:hidden' />
          <button
            type='button'
            className={cn(control, 'ml-auto min-[801px]:hidden')}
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

        <article lang={post.locale} id='post-body' ref={articleRef} className='min-w-0'>
          <Mdx code={post.code} />
        </article>

        <aside
          id='reader-outline'
          className='sticky top-[calc(var(--bar)+2.25rem)] mx-[-0.38rem] my-[-0.35rem] max-h-[calc(100dvh-var(--bar)-3.5rem)] scrollbar-thin overflow-auto px-[.38rem] py-[.35rem] max-[1041px]:hidden'
        >
          <TableOfContents toc={post.toc} active={active} percent={percent} />
        </aside>
      </div>

      <div id='reader-ending' data-wide={width === 51} className={readerGrid}>
        <div className='col-start-2 min-w-0 pb-20 max-[801px]:col-start-1 max-[801px]:pb-14'>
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
          <div className='flex justify-end border-t pt-[1.35rem] text-compact text-copy'>
            <a
              href='#main-content'
              className='flex items-center gap-2 hover:text-foreground hover:underline hover:decoration-orange hover:underline-offset-[.23em] max-[801px]:my-[min(0px,calc(.5lh-1.375rem))] max-[801px]:min-h-11'
            >
              {m.blog_back_top()}
              <ArrowUpIcon aria-hidden='true' className='size-[1.15rem]' />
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
          className='max-h-[88dvh] w-[min(92%,25rem)] max-w-none gap-[1.1rem] overflow-auto overscroll-contain rounded-2xl border bg-background px-[1.55rem] pt-[1.45rem] pb-[1.6rem] text-base max-[801px]:top-auto max-[801px]:bottom-0 max-[801px]:max-h-[85dvh] max-[801px]:w-[min(100%,36rem)] max-[801px]:translate-y-0 max-[801px]:gap-4 max-[801px]:rounded-t-[22px] max-[801px]:rounded-b-none max-[801px]:px-[5vw] max-[801px]:pt-[1.3rem] max-[801px]:pb-[calc(1.4rem+env(safe-area-inset-bottom))] sm:max-w-none'
        >
          <DialogTitle className='mt-[-0.3rem] flex min-h-10 items-center pr-10 text-[1.35rem] font-heading tracking-heading max-[801px]:mt-[-0.1rem] max-[801px]:min-h-11 max-[801px]:text-[1.22rem] max-[801px]:tracking-subheading'>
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
