import './guestbook.css'

import type { VisitorSelection } from '@nelsonlaidev/devices/nl03'
import type { GuestbookMessage } from './types'

import { authClient } from '@nelsonlaidev/auth/client'
import { devices } from '@nelsonlaidev/devices'
import { useDeviceEntry } from '@nelsonlaidev/devices/use-device-entry'
import { useReducedMotion } from '@nelsonlaidev/devices/use-reduced-motion'
import { cn } from '@nelsonlaidev/ui/cn'
import { ResponsiveSelect } from '@nelsonlaidev/ui/components/select'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query'
import { useHydrated } from '@tanstack/react-router'
import { ArrowDownWideNarrowIcon, ArrowUpIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import * as z from 'zod'

import { InfiniteQueryPagination } from '@/components/infinite-query-pagination'
import { LoadingStatus } from '@/components/loading-status'
import { ReplyDrafts } from '@/components/reply-drafts'
import { deviceTitle, infoPage } from '@/features/pages/info-layout'
import { useLocaleHandoff } from '@/hooks/use-locale-handoff'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { guestbookMessagesInfiniteOptions } from './guestbook.queries'
import { Message } from './message'
import { MessageBoard } from './message-board'
import { VisitorDisplay } from './visitor-display'

const guestbookView = z.object({
  page: z.number().int().nonnegative(),
  sort: z.enum(['newest', 'oldest']),
})

export function Messages(props: { title: string; userId?: string }) {
  const session = authClient.useSession()
  const userId = session.isPending ? props.userId : session.data?.user.id
  const client = useQueryClient()
  const hydrated = useHydrated()
  const reduced = useReducedMotion()

  const saved = useLocaleHandoff('nl.guestbook.locale', guestbookView, capture)
  const [sortOrder, setSortOrder] = useState(saved?.sort ?? 'newest')
  const [requestedPage, setRequestedPage] = useState(saved?.page ?? 0)
  const sort = hydrated ? sortOrder : 'newest'
  const page = hydrated ? requestedPage : 0

  function capture(): z.infer<typeof guestbookView> {
    return { page, sort }
  }

  const [animatedPage, setAnimatedPage] = useState<number>()
  const [flash, setFlash] = useState<{ id: string; arrival?: boolean }>()
  const [previewId, setPreviewId] = useState<string>()
  const [selection, setSelection] = useState<VisitorSelection>()
  useEffect(() => {
    function followFragment() {
      const id = /^#note-([\w-]{1,100})$/.exec(location.hash)?.[1]
      if (id) setSelection({ id })
    }
    // The server never receives a fragment, so apply the initial link after hydration.
    // oxlint-disable-next-line @eslint-react/set-state-in-effect
    followFragment()
    globalThis.addEventListener('hashchange', followFragment)
    return () => {
      globalThis.removeEventListener('hashchange', followFragment)
    }
  }, [])
  const target = selection?.id
  const [returning, setReturning] = useState(false)
  const [displayVisible, setDisplayVisible] = useState(true)

  const handledSelectionRef = useRef<typeof selection>(undefined)
  const previewTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const deskRef = useRef<HTMLDivElement>(null)
  const displayRef = useRef<HTMLElement>(null)
  useDeviceEntry(displayRef, 'visitors', !session.isPending)

  const messageQuery = useInfiniteQuery(guestbookMessagesInfiniteOptions(sort, userId))

  // A visitor's latest message can be many pages away. Fetch only that message
  // until normal pagination reaches it, then use the copy from the stream.
  const messages = messageQuery.data?.pages.flatMap((part) => part.messages) ?? []
  const targetLoaded = messages.some((message) => message.id === target)
  const targetQuery = useQuery(
    orpc.guestbook.list.queryOptions({
      input: { target },
      queryKey: [...orpc.guestbook.list.key(), { target, userId }],
      meta: { errorHandledLocally: true },
      enabled: Boolean(target) && !targetLoaded,
    }),
  )
  const linkedMessage = target && !targetLoaded ? targetQuery.data?.messages[0] : undefined
  const items = linkedMessage ? [...messages, linkedMessage] : messages
  const returnTo = targetLoaded || linkedMessage ? selection?.returnTo : undefined

  const observeDesk = useCallback((panel: HTMLDivElement | null) => {
    deskRef.current = panel
    if (!panel) return

    const observer = new ResizeObserver(() => {
      panel.style.setProperty('--desk-height', `${panel.offsetHeight}px`)
    })

    function checkVisibility() {
      const bar = document.querySelector('#site-shell > header')?.clientHeight ?? 0
      const screen = displayRef.current
      if (screen) setDisplayVisible(screen.getBoundingClientRect().bottom > bar)
    }

    observer.observe(panel)
    checkVisibility()
    globalThis.addEventListener('scroll', checkVisibility, { passive: true })
    globalThis.addEventListener('resize', checkVisibility)

    return () => {
      observer.disconnect()
      globalThis.removeEventListener('scroll', checkVisibility)
      globalThis.removeEventListener('resize', checkVisibility)
      clearTimeout(previewTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!target || handledSelectionRef.current === selection) return

    const item = document.querySelector<HTMLElement>(`#note-${CSS.escape(target)}`)
    if (item) {
      handledSelectionRef.current = selection
      item.focus({ preventScroll: true })
      item.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' })
    } else if (!targetQuery.isFetching && (targetQuery.isError || targetQuery.data?.messages.length === 0)) {
      handledSelectionRef.current = selection
      toast.add({ type: 'error', title: m.error_failed_to_load_messages() })
      void client.invalidateQueries({ queryKey: orpc.guestbook.visitors.key() })
      void client.invalidateQueries({ queryKey: guestbookMessagesInfiniteOptions(sort, userId).queryKey })
    }
  }, [
    target,
    selection,
    targetLoaded,
    targetQuery.isFetching,
    targetQuery.isError,
    targetQuery.data,
    reduced,
    client,
    sort,
    userId,
  ])

  const waitingForTarget = target && !targetLoaded && targetQuery.isFetching
  useEffect(() => {
    if (!flash || waitingForTarget) return
    const timer = setTimeout(() => {
      setFlash(undefined)
    }, 1900)

    return () => {
      clearTimeout(timer)
    }
  }, [flash, waitingForTarget])

  function previewMessage(message: GuestbookMessage) {
    if (returnTo) return

    clearTimeout(previewTimerRef.current)
    setPreviewId(message.id)
    if (page !== message.visitorPage) setAnimatedPage(message.visitorPage)
    setRequestedPage(message.visitorPage)
  }

  function clearPreview() {
    clearTimeout(previewTimerRef.current)
    setPreviewId(undefined)
  }

  function clearSelection() {
    clearPreview()
    setSelection(undefined)
  }

  async function returnToVisitor() {
    if (!returnTo || returning) return
    setReturning(true)

    try {
      const visitors = await client.query(orpc.guestbook.visitors.queryOptions({ input: { page: returnTo.page } }))
      setSelection(undefined)
      setRequestedPage(visitors.page)
      requestAnimationFrame(() => {
        displayRef.current?.scrollIntoView({ block: 'center' })
        const button = document.querySelector<HTMLElement>(`#visitor-${CSS.escape(returnTo.userId)}`)
        const destination = button ?? displayRef.current?.querySelector<HTMLButtonElement>('button:enabled')
        destination?.focus({ preventScroll: true })
      })
    } catch {
      toast.add({ type: 'error', title: m.error_failed_to_load_messages() })
    } finally {
      setReturning(false)
    }
  }

  return (
    <ReplyDrafts
      key={JSON.stringify([userId, session.isPending])}
      pending={session.isPending}
      scope='guestbook'
      allowAnonymous
      userId={userId}
    >
      <div
        id='guestbook'
        className={cn(
          infoPage,
          'grid items-start gap-x-[9%] gap-y-8 pb-24 max-[1101px]:gap-x-[6%] max-[801px]:max-w-136 max-[801px]:grid-cols-1 max-[801px]:pb-16',
          'min-[801px]:grid-cols-[42%_minmax(0,1fr)] min-[801px]:max-[1101px]:grid-cols-[44%_minmax(0,1fr)]',
        )}
      >
        <div
          ref={observeDesk}
          id='guest-desk'
          className='min-w-0 min-[801px]:sticky min-[801px]:top-[min(calc(var(--bar)+1.5rem),calc(100dvh-var(--desk-height,0px)-1rem))]'
        >
          <header className='@container mb-[1.45rem] max-[801px]:mb-5'>
            <h1
              className={cn(
                deviceTitle,
                'min-[801px]:text-[clamp(3.4rem,5.55vw,5rem)] min-[801px]:text-wrap min-[801px]:[@media(height<=810px)]:text-[3.65rem]',
                '[:lang(es),:lang(pt)]:text-[clamp(2.12rem,14cqw,4.65rem)] [:lang(es),:lang(pt)]:text-balance',
              )}
            >
              {props.title}
            </h1>
            <p className='mt-[.86rem] text-[clamp(1rem,1.29vw,1.18rem)] text-copy'>{m.guestbook_intro()}</p>
          </header>

          <VisitorDisplay
            displayRef={displayRef}
            page={page}
            animatedPage={animatedPage}
            arrivalId={flash?.arrival ? flash.id : undefined}
            messages={items}
            previewId={previewId}
            onPreview={setPreviewId}
            onClearPreview={clearPreview}
            onPageChange={(nextPage) => {
              clearSelection()
              setAnimatedPage(nextPage)
              setRequestedPage(nextPage)
            }}
            onSelect={(visitor) => {
              clearPreview()
              if (visitor.id === target && !targetLoaded) void targetQuery.refetch()
              setSelection(visitor)
              setFlash({ id: visitor.id })
            }}
          />

          <MessageBoard
            onCreated={(id) => {
              setSortOrder('newest')
              setRequestedPage(0)
              clearSelection()
              setFlash({ id, arrival: true })

              const stream = document.querySelector('#guest-stream')
              if (stream && stream.getBoundingClientRect().top < 0) {
                deskRef.current?.parentElement?.scrollIntoView({ block: 'start' })
              }
            }}
          />
        </div>

        <section id='guest-stream' className='min-w-0' data-testid='guestbook-messages-list'>
          <header className='flex flex-wrap items-center justify-between gap-3 border-b pt-[.35rem] pb-[1.3rem] max-[801px]:pb-[.8rem]'>
            <h2 className='text-[clamp(1.5rem,2vw,1.86rem)] leading-heading font-heading tracking-heading'>
              {m.guestbook_messages()}{' '}
              <span className='ml-[.28rem] align-middle font-mono text-base/[normal] font-normal tracking-label text-muted-foreground'>
                {messageQuery.data?.pages[0]?.total ?? '—'}
              </span>
            </h2>
            <ResponsiveSelect
              startIcon={<ArrowDownWideNarrowIcon aria-hidden='true' />}
              containerClassName='h-auto border-0 bg-transparent text-[.93rem] text-copy [&>svg:first-child]:left-0 [&>svg:last-child]:right-0'
              className='field-sizing-content w-auto py-[.4rem] pr-[1.4rem] pl-6'
              aria-label={m.blog_comments_sort_by()}
              value={sort}
              options={[
                { value: 'newest', label: m.studio_newest() },
                { value: 'oldest', label: m.studio_oldest() },
              ]}
              onValueChange={(value) => {
                clearSelection()
                setSortOrder(value === 'oldest' ? 'oldest' : 'newest')
              }}
            />
          </header>

          {items.map((message) => (
            <article
              key={message.id}
              id={`note-${message.id}`}
              tabIndex={-1}
              data-flash={message.id === flash?.id}
              data-testid={`message-${message.id}`}
              onPointerEnter={(event) => {
                clearTimeout(previewTimerRef.current)
                if (event.pointerType === 'touch') return
                previewTimerRef.current = setTimeout(() => {
                  previewMessage(message)
                }, 100)
              }}
              onPointerLeave={clearPreview}
              onFocus={() => {
                previewMessage(message)
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) clearPreview()
              }}
              data-linked={previewId === message.id}
              className='relative isolate grid scroll-m-6 grid-cols-[2.6rem_minmax(0,1fr)] items-start gap-4 border-b pt-[1.8rem] pb-[1.45rem] outline-none max-[801px]:grid-cols-[2.2rem_minmax(0,1fr)] max-[801px]:gap-[.8rem] max-[801px]:pt-[1.45rem] max-[801px]:pb-[1.1rem]'
            >
              <Message message={message} session={session.data} />
            </article>
          ))}
          {(messageQuery.isPending || messageQuery.isFetchingNextPage || targetQuery.isFetching) && <LoadingStatus />}
          {/* Scrolling to a direct link would otherwise keep the sentinel in view and fetch every intervening page. */}
          <InfiniteQueryPagination
            query={messageQuery}
            autoLoad={!linkedMessage}
            errorMessage={m.error_failed_to_load_messages()}
            errorClassName='space-y-4 py-10 text-center text-muted-foreground'
          />
          {messageQuery.isSuccess && items.length === 0 && (
            <p className='py-10 text-center text-sm text-muted-foreground'>{m.guestbook_no_messages()}</p>
          )}
          {returnTo && !displayVisible && (
            <button
              type='button'
              aria-label={`${m.blog_back_top()} · ${devices.nl03.code}`}
              className='sticky bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-5 mt-4 -mb-15 ml-auto flex min-h-11 items-center gap-2 rounded-[10px] bg-foreground px-[.95rem] py-[.6rem] font-mono text-[.88rem] font-emphasis text-background shadow-[0_5px_16px_#0002] min-[801px]:hidden'
              disabled={returning}
              aria-busy={returning}
              onClick={returnToVisitor}
            >
              <ArrowUpIcon aria-hidden='true' className='size-4' />
              {devices.nl03.code}
            </button>
          )}
        </section>
      </div>
    </ReplyDrafts>
  )
}
