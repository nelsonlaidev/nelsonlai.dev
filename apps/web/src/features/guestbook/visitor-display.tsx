import type { GuestbookMessage } from './types'

import { devices } from '@nelsonlaidev/brand/devices'
import { placement } from '@nelsonlaidev/brand/projection'
import projection from '@nelsonlaidev/brand/projections/nl03.json'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { UserAvatar } from '@/components/user-avatar'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { guestbookAuthorName } from './author-name'

const pageControls = [
  { direction: 'prev', key: 'ArrowLeft', step: -1, label: m.guestbook_prev },
  { direction: 'next', key: 'ArrowRight', step: 1, label: m.guestbook_next },
] as const

export type VisitorSelection = {
  id: string
  returnTo?: { page: number; userId: string }
}

type VisitorDisplayProps = {
  displayRef: React.RefObject<HTMLElement | null>
  page: number
  animatedPage?: number
  arrivalId?: string
  messages: GuestbookMessage[]
  previewId?: string
  onPreview: (id: string) => void
  onClearPreview: () => void
  onPageChange: (page: number) => void
  onSelect: (selection: VisitorSelection) => void
}

export function VisitorDisplay(props: VisitorDisplayProps) {
  const {
    displayRef,
    page,
    animatedPage,
    arrivalId,
    messages,
    previewId,
    onPreview,
    onClearPreview,
    onPageChange,
    onSelect,
  } = props

  // Keep the paging controls focused and enabled while the next page loads.
  const visitors = useQuery(
    orpc.guestbook.visitors.queryOptions({ input: { page }, placeholderData: keepPreviousData }),
  )
  const displayedPage = visitors.data?.page ?? page
  const pages = visitors.data?.pages ?? 1
  const standby = visitors.isSuccess && visitors.data.items.length === 0

  // Prefer a loaded message's full body over the visitor's truncated preview.
  const preview = previewId
    ? (messages.find((item) => item.id === previewId) ??
      visitors.data?.items.find((visitor) => visitor.messageId === previewId))
    : undefined
  let readout: string = m.guestbook_recent()
  if (preview) {
    const name = 'user' in preview ? preview.user.name : preview.name
    const body = 'body' in preview ? preview.body : preview.preview
    readout = `${guestbookAuthorName(preview.userId, name)} · ${body}`
  }

  function turnPage(step: -1 | 1) {
    if (pages <= 1) return

    // Repeated presses advance from the requested page while the previous page is still visible.
    const from = visitors.isPlaceholderData ? page : displayedPage
    onPageChange((from + pages + step) % pages)
  }

  return (
    <section
      ref={displayRef}
      id='visitor-display'
      aria-label={`${devices.nl03.code} · ${m.guestbook_recent()}`}
      className='@container relative isolate mx-[-1%] mb-6 w-[102%]'
      onKeyDownCapture={(event) => {
        if (pages < 2 || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return
        const control = pageControls.find((item) => item.key === event.key)
        if (!control) return

        event.preventDefault()
        turnPage(control.step)
        event.currentTarget
          .querySelector<HTMLButtonElement>(`[data-direction="${control.key}"]`)
          ?.focus({ preventScroll: true })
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
          data-bank-turn={animatedPage === displayedPage && !!visitors.data}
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
              data-arrival={arrivalId && arrivalId === visitor.messageId}
              onPointerEnter={() => {
                onPreview(visitor.messageId)
              }}
              onPointerLeave={onClearPreview}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) onClearPreview()
              }}
              onFocus={() => {
                onPreview(visitor.messageId)
              }}
              onClick={() => {
                onSelect({
                  id: visitor.messageId,
                  returnTo: matchMedia('(width < 801px)').matches
                    ? { page: displayedPage, userId: visitor.userId }
                    : undefined,
                })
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
                      {m.admin_pagination_page_of({ page: displayedPage + 1, total: pages })}
                    </span>
                    <span aria-hidden='true'>
                      {String(displayedPage + 1).padStart(2, '0')} / {String(pages).padStart(2, '0')}
                    </span>
                  </>
                )}
          </span>
        </div>
      </div>
      {pageControls.map(({ direction, key, step, label }) => (
        <button
          type='button'
          key={direction}
          data-direction={key}
          className='absolute rounded-[14%/21%] transition-[background,box-shadow] duration-120 ease-[ease] focus-visible:outline-offset-2! focus-visible:outline-[#297bff]! enabled:hover:bg-[#fff1] enabled:active:bg-[#0002] enabled:active:shadow-[inset_0_1cqw_.9cqw_#0004]'
          style={placement(projection.size, projection[direction])}
          disabled={pages < 2}
          aria-label={label()}
          onClick={() => {
            turnPage(step)
          }}
        />
      ))}
    </section>
  )
}
