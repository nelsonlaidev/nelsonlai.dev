import './guestbook.css'

import type { GuestbookMessage } from './types'

import { authClient } from '@nelsonlaidev/auth/client'
import { devices } from '@nelsonlaidev/brand/devices'
import { placement } from '@nelsonlaidev/brand/projection'
import projection from '@nelsonlaidev/brand/projections/nl03.json'
import { cn } from '@nelsonlaidev/ui/cn'
import { ResponsiveSelect } from '@nelsonlaidev/ui/components/select'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query'
import { useHydrated } from '@tanstack/react-router'
import { ArrowDownWideNarrowIcon, ArrowUpIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import * as z from 'zod'

import { InfiniteQueryPagination } from '@/components/infinite-query-pagination'
import { LoadingStatus } from '@/components/loading-status'
import { UserAvatar } from '@/components/user-avatar'
import { ReplyDrafts } from '@/features/comments/reply-drafts'
import { deviceTitle, infoPage } from '@/features/pages/info-layout'
import { useDeviceEntry } from '@/features/pages/use-device-entry'
import { useLocaleHandoff } from '@/features/posts/use-locale-handoff'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { guestbookAuthorName } from './author-name'
import { guestbookMessagesInfiniteOptions } from './guestbook.queries'
import { Message } from './message'
import { MessageBoard } from './message-board'

const guestView = z.object({
  page: z.number().int().nonnegative(),
  sort: z.enum(['newest', 'oldest']),
})

export function Messages(props: { title: string; userId?: string }) {
  const session = authClient.useSession()
  const userId = session.isPending ? props.userId : session.data?.user.id
  const client = useQueryClient()
  const hydrated = useHydrated()
  const reduced = useReducedMotion()

  const saved = useLocaleHandoff('nl.guestbook.locale', guestView, capture)
  const [order, setOrder] = useState(saved?.sort ?? 'newest')
  const [bank, setBank] = useState(saved?.page ?? 0)
  const sort = hydrated ? order : 'newest'
  const page = hydrated ? bank : 0

  function capture(): z.infer<typeof guestView> {
    return { page, sort }
  }

  const [animatedBank, setAnimatedBank] = useState<number>()
  const [flash, setFlash] = useState<string>()
  const [selection, setSelection] = useState(0)
  const [preview, setPreview] = useState<{ userId: string; body: string; name: string; id: string }>()
  const [target, setTarget] = useState<string>()
  const [arrival, setArrival] = useState<string>()
  const [returning, setReturning] = useState(false)
  const [returnTo, setReturnTo] = useState<{ page: number; userId: string }>()
  const [deviceVisible, setDeviceVisible] = useState(true)

  const flashedRef = useRef(-1)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const deskRef = useRef<HTMLDivElement>(null)
  const deviceRef = useRef<HTMLDivElement>(null)
  useDeviceEntry(deviceRef, 'visitors', !session.isPending)

  const query = useInfiniteQuery(guestbookMessagesInfiniteOptions(sort, userId))

  // Keep the focused paging control enabled until the next bank arrives.
  const visitors = useQuery(
    orpc.guestbook.visitors.queryOptions({ input: { page }, placeholderData: keepPreviousData }),
  )
  const current = visitors.data?.page ?? page
  const pages = visitors.data?.pages ?? 1
  const standby = visitors.isSuccess && visitors.data.items.length === 0

  const messages = query.data?.pages.flatMap((part) => part.messages) ?? []
  const loaded = messages.some((message) => message.id === target)
  const direct = useQuery(
    orpc.guestbook.list.queryOptions({
      input: { target },
      queryKey: [...orpc.guestbook.list.key(), { target, userId }],
      enabled: Boolean(target) && !loaded,
    }),
  )
  const extra = target && !loaded ? direct.data?.messages[0] : undefined
  const items = extra ? [...messages, extra] : messages
  const readout = preview
    ? `${guestbookAuthorName(preview.userId, preview.name)} · ${preview.body}`
    : m.guestbook_recent()

  const observeDesk = useCallback((panel: HTMLDivElement | null) => {
    deskRef.current = panel
    if (!panel) return

    const observer = new ResizeObserver(() => {
      panel.style.setProperty('--desk-height', `${panel.offsetHeight}px`)
    })

    function checkVisibility() {
      const bar = document.querySelector('#site-shell > header')?.clientHeight ?? 0
      const screen = deviceRef.current
      if (screen) setDeviceVisible(screen.getBoundingClientRect().bottom > bar)
    }

    observer.observe(panel)
    checkVisibility()
    globalThis.addEventListener('scroll', checkVisibility, { passive: true })
    globalThis.addEventListener('resize', checkVisibility)

    return () => {
      observer.disconnect()
      globalThis.removeEventListener('scroll', checkVisibility)
      globalThis.removeEventListener('resize', checkVisibility)
      clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!target || flashedRef.current === selection) return

    const item = document.querySelector<HTMLElement>(`#note-${CSS.escape(target)}`)
    if (item) {
      flashedRef.current = selection
      item.focus({ preventScroll: true })
      item.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' })
    } else if (direct.isError || direct.data?.messages.length === 0) {
      flashedRef.current = selection
      toast.add({ type: 'error', title: m.error_failed_to_load_messages() })
      void client.invalidateQueries({ queryKey: orpc.guestbook.visitors.key() })
      void client.invalidateQueries({ queryKey: guestbookMessagesInfiniteOptions(sort, userId).queryKey })
    }
  }, [target, selection, loaded, direct.isError, direct.data, reduced, client, sort, userId])

  useEffect(() => {
    if (!flash) return
    const timer = setTimeout(() => {
      setFlash(undefined)
      setArrival(undefined)
    }, 1900)

    return () => {
      clearTimeout(timer)
    }
  }, [flash, selection])

  function flip(delta: number) {
    if (pages <= 1) return

    clear()
    setReturnTo(undefined)

    const from = visitors.isPlaceholderData ? page : current
    const next = (from + pages + delta) % pages

    setAnimatedBank(next)
    setBank(next)
  }

  function show(message: GuestbookMessage) {
    if (returnTo) return

    clearTimeout(timerRef.current)
    setPreview({ ...message, name: message.user.name })
    if (page !== message.visitorPage) setAnimatedBank(message.visitorPage)
    setBank(message.visitorPage)
  }

  function clear() {
    clearTimeout(timerRef.current)
    setPreview(undefined)
  }

  return (
    <ReplyDrafts
      key={session.isPending ? 'pending' : (userId ?? 'guest')}
      pending={session.isPending}
      slug='/guestbook'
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

          <section
            ref={deviceRef}
            id='visitor-display'
            aria-label={`${devices.nl03.code} · ${m.guestbook_recent()}`}
            className='@container relative isolate mx-[-1%] mb-6 w-[102%]'
            onKeyDownCapture={(event) => {
              if (pages < 2 || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return
              if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault()
                flip(event.key === 'ArrowLeft' ? -1 : 1)
                deviceRef.current
                  ?.querySelector<HTMLButtonElement>(`[data-direction="${event.key}"]`)
                  ?.focus({ preventScroll: true })
              }
            }}
          >
            <img
              alt=''
              src={devices.nl03.src}
              width={projection.size[0]}
              height={projection.size[1]}
              className='pointer-events-none w-full'
            />
            <div
              className='absolute grid grid-rows-[minmax(0,1fr)_23%] rounded-[3%/8%] bg-[radial-gradient(#ffffff22_.6px,transparent_.9px)] bg-size-[1.09cqw_1.09cqw] bg-center px-[2.5%] pt-[1.7%] pb-[.35%] text-[#f7f7f7]'
              style={placement(projection.size, projection.screen)}
            >
              <div
                key={visitors.data?.page}
                data-bank-turn={animatedBank === current && !!visitors.data}
                className='grid min-w-0 grid-cols-7 grid-rows-2 pb-[1.6%]'
              >
                {standby && (
                  <svg
                    viewBox='0 0 106 16'
                    className='col-span-full row-span-full w-[67cqw] place-self-center text-[#ff8652]'
                    aria-hidden='true'
                    fill='currentColor'
                  >
                    <path d='M0 8H36M70 8H106' stroke='#ffffff56' strokeDasharray='1 3' />
                    <path fillRule='evenodd' d='M43 2h13v2H45v8h16V7h2v7H43z' />
                    <path d='M45 4h2v2h-2zm2 2h3v2h-3zm3 2h6v2h-6zm6-2h3v2h-3z' />
                    <path fill='#ffe0bc' d='M60 0h2v2h2v2h-2v2h-2V4h-2V2h2z' />
                  </svg>
                )}
                {visitors.data?.items.map((visitor) => (
                  <button
                    key={visitor.userId}
                    id={`visitor-${visitor.userId}`}
                    type='button'
                    aria-label={`${guestbookAuthorName(visitor.userId, visitor.name)} · ${visitor.preview}`}
                    className='grid min-h-0 place-items-center rounded-[1cqw] focus-visible:outline-2! focus-visible:-outline-offset-1!'
                    data-lit={preview?.userId === visitor.userId}
                    data-arrival={arrival === visitor.id}
                    onPointerEnter={() => {
                      setPreview({ ...visitor, body: visitor.preview })
                    }}
                    onPointerLeave={clear}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) clear()
                    }}
                    onFocus={() => {
                      setPreview({ ...visitor, body: visitor.preview })
                    }}
                    onClick={() => {
                      clear()
                      setReturnTo(
                        matchMedia('(max-width:800px)').matches ? { page: current, userId: visitor.userId } : undefined,
                      )
                      setTarget(visitor.id)
                      setFlash(visitor.id)
                      setSelection((value) => value + 1)
                    }}
                  >
                    <UserAvatar
                      id={visitor.userId}
                      name={guestbookAuthorName(visitor.userId, visitor.name)}
                      avatarSeed={visitor.avatarSeed}
                      author={visitor.role === 'admin'}
                      className='size-[7.65cqw]! rounded-[1.1cqw] [&_path]:fill-[#13151a]'
                    />
                  </button>
                ))}
              </div>
              <div
                data-ticker=''
                className='mx-[2%] flex min-w-0 items-center justify-between gap-[1em] border-t border-[#ffffff36] font-mono text-[clamp(.75rem,2.88cqw,1rem)] leading-[1.3] font-emphasis tracking-tight'
              >
                {visitors.isError ? (
                  <button
                    type='button'
                    onClick={() => {
                      void visitors.refetch()
                    }}
                  >
                    <span className='sr-only'>{m.error_failed_to_load_messages()} </span>
                    {m.common_retry()}
                  </button>
                ) : (
                  <span className='truncate'>{readout}</span>
                )}
                <span className='whitespace-nowrap text-[#ff8652]' aria-live='polite'>
                  {standby
                    ? m.guestbook_standby()
                    : visitors.data && (
                        <>
                          <span className='sr-only'>
                            {m.admin_pagination_page_of({ page: current + 1, total: pages })}
                          </span>
                          <span aria-hidden='true'>
                            {String(current + 1).padStart(2, '0')} / {String(pages).padStart(2, '0')}
                          </span>
                        </>
                      )}
                </span>
              </div>
            </div>
            {(['prev', 'next'] as const).map((direction) => (
              <button
                type='button'
                key={direction}
                data-direction={direction === 'prev' ? 'ArrowLeft' : 'ArrowRight'}
                className='absolute rounded-[14%/21%] transition-[background,box-shadow] duration-120 ease-[ease] focus-visible:outline-offset-2! focus-visible:outline-[#297bff]! enabled:hover:bg-[#fff1] enabled:active:bg-[#0002] enabled:active:shadow-[inset_0_1cqw_.9cqw_#0004]'
                style={placement(projection.size, projection[direction])}
                disabled={pages < 2}
                aria-label={direction === 'prev' ? m.guestbook_prev() : m.guestbook_next()}
                onClick={() => {
                  flip(direction === 'prev' ? -1 : 1)
                }}
              />
            ))}
          </section>

          <MessageBoard
            onCreated={(id) => {
              setOrder('newest')
              setBank(0)
              clear()
              setReturnTo(undefined)
              setArrival(id)
              setFlash(id)
              if ((document.querySelector('#guest-stream')?.getBoundingClientRect().top ?? 0) < 0)
                deskRef.current?.parentElement?.scrollIntoView({ block: 'start' })
              setTarget(undefined)
              void client.invalidateQueries({ queryKey: orpc.guestbook.visitors.key() })
            }}
          />
        </div>

        <section id='guest-stream' className='min-w-0' data-testid='guestbook-messages-list'>
          <header className='flex flex-wrap items-center justify-between gap-3 border-b pt-[.35rem] pb-[1.3rem] max-[801px]:pb-[.8rem]'>
            <h2 className='text-[clamp(1.5rem,2vw,1.86rem)] leading-heading font-heading tracking-heading'>
              {m.guestbook_messages()}{' '}
              <span className='ml-[.28rem] align-middle font-mono text-base/[normal] font-normal tracking-label text-muted-foreground'>
                {query.data?.pages[0]?.total ?? '—'}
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
                setTarget(undefined)
                setOrder(value === 'oldest' ? 'oldest' : 'newest')
              }}
            />
          </header>

          {items.map((message) => (
            <article
              key={message.id}
              id={`note-${message.id}`}
              tabIndex={-1}
              data-flash={message.id === flash}
              data-testid={`message-${message.id}`}
              onPointerEnter={(event) => {
                clearTimeout(timerRef.current)
                if (event.pointerType !== 'touch')
                  timerRef.current = setTimeout(() => {
                    show(message)
                  }, 100)
              }}
              onPointerLeave={clear}
              onFocus={() => {
                show(message)
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) clear()
              }}
              data-linked={preview?.id === message.id}
              className='relative isolate grid scroll-m-6 grid-cols-[2.6rem_minmax(0,1fr)] items-start gap-4 border-b pt-[1.8rem] pb-[1.45rem] outline-none max-[801px]:grid-cols-[2.2rem_minmax(0,1fr)] max-[801px]:gap-[.8rem] max-[801px]:pt-[1.45rem] max-[801px]:pb-[1.1rem]'
            >
              <Message message={message} session={session.data} />
            </article>
          ))}
          {(query.isPending || query.isFetchingNextPage || direct.isFetching) && <LoadingStatus />}
          <InfiniteQueryPagination
            query={query}
            errorMessage={m.error_failed_to_load_messages()}
            errorClassName='space-y-4 py-10 text-center text-muted-foreground'
          />
          {query.isSuccess && items.length === 0 && (
            <p className='py-10 text-center text-sm text-muted-foreground'>{m.guestbook_no_messages()}</p>
          )}
          {returnTo && !deviceVisible && (
            <button
              type='button'
              aria-label={`${m.blog_back_top()} · ${devices.nl03.code}`}
              className='sticky bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-5 mt-4 -mb-15 ml-auto flex min-h-11 items-center gap-2 rounded-[10px] bg-foreground px-[.95rem] py-[.6rem] font-mono text-[.88rem] font-emphasis text-background shadow-[0_5px_16px_#0002] min-[801px]:hidden'
              disabled={returning}
              aria-busy={returning}
              onClick={async () => {
                if (returning) return
                setReturning(true)

                try {
                  const visitor = await client.query(
                    orpc.guestbook.visitors.queryOptions({ input: { page: returnTo.page } }),
                  )
                  setReturnTo(undefined)
                  setBank(visitor.page)
                  requestAnimationFrame(() => {
                    deviceRef.current?.scrollIntoView({ block: 'center' })
                    document
                      .querySelector<HTMLElement>(`#visitor-${CSS.escape(returnTo.userId)}`)
                      ?.focus({ preventScroll: true })
                  })
                } catch {
                  toast.add({ type: 'error', title: m.error_failed_to_load_messages() })
                } finally {
                  setReturning(false)
                }
              }}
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
