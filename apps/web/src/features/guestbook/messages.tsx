import './guestbook.css'

import type { GuestbookMessage } from './types'

import { authClient } from '@detent/auth/client'
import { ResponsiveSelect } from '@detent/ui/components/select'
import { toast } from '@detent/ui/components/toast'
import { css, cx } from '@detent/ui/css'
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
import { devices } from '@/lib/devices'
import { orpc } from '@/lib/orpc-client'
import { placement } from '@/lib/projection'
import { m } from '@/paraglide/messages'

import { guestbookAuthorName } from './author-name'
import { guestbookMessagesInfiniteOptions } from './guestbook.queries'
import { Message } from './message'
import { MessageBoard } from './message-board'
import model from './nl03.json'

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
        className={cx(
          infoPage,
          css({
            display: 'grid',
            alignItems: 'flex-start',
            columnGap: '[9%]',
            rowGap: '8',
            paddingBottom: '24',
            '@media (width < 1101px)': { columnGap: '[6%]' },
            _mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))', maxWidth: '[34rem]', paddingBottom: '16' },
            '@media (801px <= width < 1101px)': { gridTemplateColumns: '44% minmax(0, 1fr)' },
            '@media (width >= 1101px)': { gridTemplateColumns: '42% minmax(0, 1fr)' },
          }),
        )}
      >
        <div
          ref={observeDesk}
          id='guest-desk'
          className={css({
            minWidth: '0',
            _desktop: {
              position: 'sticky',
              top: '[min(calc(var(--bar) + 1.5rem), calc(100dvh - var(--desk-height, 0px) - 1rem))]',
            },
          })}
        >
          <header
            className={css({ containerType: 'inline-size', marginBottom: '[1.45rem]', _mobile: { marginBottom: '5' } })}
          >
            <h1
              className={css(deviceTitle, {
                _desktop: {
                  textWrap: 'wrap',
                  fontSize: '[clamp(3.4rem, 5.55vw, 5rem)]',
                  '@media (height<=810px)': { fontSize: '[3.65rem]' },
                },
                '&:is(:lang(es), :lang(pt))': { textWrap: 'balance', fontSize: '[clamp(2.12rem, 14cqw, 4.65rem)]' },
              })}
            >
              {props.title}
            </h1>
            <p className={css({ marginTop: '[.86rem]', color: 'copy', fontSize: '[clamp(1rem, 1.29vw, 1.18rem)]' })}>
              {m.guestbook_intro()}
            </p>
          </header>

          <section
            ref={deviceRef}
            id='visitor-display'
            aria-label={`${devices.nl03.code} · ${m.guestbook_recent()}`}
            className={css({
              containerType: 'inline-size',
              position: 'relative',
              width: '[102%]',
              marginInline: '[-1%]',
              marginBottom: '6',
              isolation: 'isolate',
            })}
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
              width={model.size[0]}
              height={model.size[1]}
              className={css({ width: 'full', pointerEvents: 'none' })}
            />
            <div
              className={css({
                display: 'grid',
                position: 'absolute',
                gridTemplateRows: 'minmax(0, 1fr) 23%',
                borderRadius: '[3%/8%]',
                paddingInline: '[2.5%]',
                paddingBottom: '[.35%]',
                paddingTop: '[1.7%]',
                color: 'guestbook.text',
                backgroundPosition: 'center',
                backgroundImage: '[radial-gradient(#ffffff22 .6px, transparent .9px)]',
                backgroundSize: '1.09cqw 1.09cqw',
              })}
              style={placement(model.size, model.screen)}
            >
              <div
                key={visitors.data?.page}
                data-bank-turn={animatedBank === current && !!visitors.data}
                className={css({
                  display: 'grid',
                  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                  gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
                  minWidth: '0',
                  paddingBottom: '[1.6%]',
                })}
              >
                {standby && (
                  <svg
                    viewBox='0 0 106 16'
                    className={css({
                      gridColumn: '1 / -1',
                      gridRow: '1 / -1',
                      width: '[67cqw]',
                      color: 'guestbook.accent',
                      placeSelf: 'center',
                    })}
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
                    className={css({
                      display: 'grid',
                      borderRadius: '[1cqw]',
                      minHeight: '0',
                      placeItems: 'center',
                      _focusVisible: {
                        outlineOffset: '[-1px]',
                        outlineWidth: '2px',
                        outlineStyle: 'solid',
                      },
                    })}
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
                      className={css({
                        borderRadius: '[1.1cqw]',
                        boxSize: '[7.65cqw]',
                        '& path': { fill: 'guestbook.ink' },
                      })}
                    />
                  </button>
                ))}
              </div>
              <div
                data-ticker=''
                className={css({
                  display: 'flex',
                  gap: '[1em]',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderColor: 'guestbook.border',
                  borderTopWidth: '1px',
                  minWidth: '0',
                  marginInline: '[2%]',
                  fontFamily: 'mono',
                  fontSize: '[clamp(.75rem, 2.88cqw, 1rem)]',
                  fontWeight: 'emphasis',
                  letterSpacing: 'tight',
                  lineHeight: '[1.3]',
                })}
              >
                {visitors.isError ? (
                  <button
                    type='button'
                    onClick={() => {
                      void visitors.refetch()
                    }}
                  >
                    <span className={css({ srOnly: true })}>{m.error_failed_to_load_messages()} </span>
                    {m.common_retry()}
                  </button>
                ) : (
                  <span className={css({ truncate: true })}>{readout}</span>
                )}
                <span className={css({ color: 'guestbook.accent', whiteSpace: 'nowrap' })} aria-live='polite'>
                  {standby
                    ? m.guestbook_standby()
                    : visitors.data && (
                        <>
                          <span className={css({ srOnly: true })}>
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
                className={css({
                  position: 'absolute',
                  borderRadius: '[14%/21%]',
                  transitionDuration: '[120ms]',
                  transitionProperty: 'background, box-shadow',
                  transitionTimingFunction: '[ease]',
                  _focusVisible: { outlineOffset: '[2px]', outlineColor: 'guestbook.focus' },
                  '@media (hover: hover)': { '&:enabled:hover': { backgroundColor: 'overlay.sheen' } },
                  '&:enabled:active': { backgroundColor: 'overlay.shadow', boxShadow: '[inset 0 1cqw .9cqw #0004]' },
                })}
                style={placement(model.size, model[direction])}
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

        <section id='guest-stream' className={css({ minWidth: '0' })} data-testid='guestbook-messages-list'>
          <header
            className={css({
              display: 'flex',
              gap: '3',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottomWidth: '1px',
              paddingBottom: '[1.3rem]',
              paddingTop: '[.35rem]',
              flexWrap: 'wrap',
              _mobile: { paddingBottom: '[.8rem]' },
            })}
          >
            <h2
              className={css({
                fontSize: '[clamp(1.5rem, 2vw, 1.86rem)]',
                fontWeight: 'heading',
                letterSpacing: 'heading',
                lineHeight: 'heading',
              })}
            >
              {m.guestbook_messages()}{' '}
              <span
                className={css({
                  marginLeft: '[.28rem]',
                  color: 'muted-foreground',
                  fontFamily: 'mono',
                  fontSize: 'md',
                  fontWeight: 'normal',
                  letterSpacing: 'label',
                  lineHeight: 'normal',
                  verticalAlign: 'middle',
                })}
              >
                {query.data?.pages[0]?.total ?? '—'}
              </span>
            </h2>
            <ResponsiveSelect
              startIcon={<ArrowDownWideNarrowIcon aria-hidden='true' />}
              containerClassName={css({
                borderWidth: '0px',
                height: 'auto',
                color: 'copy',
                fontSize: '[.93rem]',
                lineHeight: 'body',
                backgroundColor: 'transparent',
                '& > svg:first-child': { left: '0' },
                '& > svg:last-child': { right: '0' },
              })}
              className={css({
                width: 'auto',
                paddingBlock: '[.4rem]',
                paddingLeft: '6',
                paddingRight: '[1.4rem]',
                fieldSizing: 'content',
              })}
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
              className={css({
                display: 'grid',
                position: 'relative',
                gap: '4',
                alignItems: 'flex-start',
                gridTemplateColumns: '2.6rem minmax(0, 1fr)',
                borderBottomWidth: '1px',
                paddingBottom: '[1.45rem]',
                paddingTop: '[1.8rem]',
                scrollMargin: '6',
                isolation: 'isolate',
                outlineStyle: 'none',
                _mobile: {
                  gap: '[.8rem]',
                  gridTemplateColumns: '2.2rem minmax(0, 1fr)',
                  paddingBottom: '[1.1rem]',
                  paddingTop: '[1.45rem]',
                },
              })}
            >
              <Message message={message} session={session.data} />
            </article>
          ))}
          {(query.isPending || query.isFetchingNextPage || direct.isFetching) && <LoadingStatus />}
          <InfiniteQueryPagination
            query={query}
            errorMessage={m.error_failed_to_load_messages()}
            errorClassName={css({
              paddingBlock: '10',
              color: 'muted-foreground',
              textAlign: 'center',
              '& > :where(:not(:last-child))': { marginBlockEnd: '4' },
            })}
          />
          {query.isSuccess && items.length === 0 && (
            <p
              className={css({
                paddingBlock: '10',
                color: 'muted-foreground',
                fontSize: 'sm',
                lineHeight: 'sm',
                textAlign: 'center',
              })}
            >
              {m.guestbook_no_messages()}
            </p>
          )}
          {returnTo && !deviceVisible && (
            <button
              type='button'
              aria-label={`${m.blog_back_top()} · ${devices.nl03.code}`}
              className={css({
                display: 'flex',
                zIndex: '[5]',
                position: 'sticky',
                bottom: '[max(1.25rem, env(safe-area-inset-bottom))]',
                gap: '2',
                alignItems: 'center',
                borderRadius: '[10px]',
                minHeight: '11',
                marginBottom: '[-3.75rem]',
                marginLeft: 'auto',
                marginTop: '4',
                paddingInline: '[.95rem]',
                paddingBlock: '[.6rem]',
                color: 'background',
                fontFamily: 'mono',
                fontSize: '[.88rem]',
                fontWeight: 'emphasis',
                backgroundColor: 'foreground',
                boxShadow: '[0 5px 16px #0002]',
                _desktop: { display: 'none' },
              })}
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
              <ArrowUpIcon aria-hidden='true' className={css({ boxSize: '4' })} />
              {devices.nl03.code}
            </button>
          )}
        </section>
      </div>
    </ReplyDrafts>
  )
}
