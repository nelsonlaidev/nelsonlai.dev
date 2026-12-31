import { devices } from '@nelsonlaidev/devices'
import { placement } from '@nelsonlaidev/devices/projection'
import projection from '@nelsonlaidev/devices/projections/nl03.json'

type Labels = {
  adminPaginationPageOf: (input: { page: number; total: number }) => string
  retry: string
  errorFailedToLoadMessages: string
  next: string
  prev: string
  recent: string
  standby: string
}

export type VisitorSelection = {
  id: string
  returnTo?: { page: number; userId: string }
}

export type VisitorControls = {
  displayRef: React.RefObject<HTMLElement | null>
  page: number
  animatedPage?: number
  arrivalId?: string

  onPreview: (id: string) => void
  onClearPreview: () => void
  onPageChange: (page: number) => void
  onSelect: (selection: VisitorSelection) => void
}

type VisitorDisplayProps = VisitorControls & {
  labels: Labels
  readout: string
  displayedPage: number
  loaded: boolean
  pages: number
  loadingPage: boolean
  standby: boolean
  failed: boolean
  onRetry: () => void
  items?: Array<{ userId: string; messageId: string; label: string; avatar: React.ReactNode }>
  previewUserId?: string
}

export function VisitorDisplay(props: VisitorDisplayProps) {
  const {
    pages,
    displayedPage,
    standby,
    readout,
    displayRef,
    page,
    animatedPage,
    arrivalId,
    onPreview,
    onClearPreview,
    onPageChange,
    onSelect,
  } = props
  const pageControls = [
    { direction: 'prev', key: 'ArrowLeft', step: -1, label: props.labels.prev },
    { direction: 'next', key: 'ArrowRight', step: 1, label: props.labels.next },
  ] as const

  function turnPage(step: -1 | 1) {
    if (pages <= 1) return

    // Repeated presses advance from the requested page while the previous page is still visible.
    const from = props.loadingPage ? page : displayedPage
    onPageChange((from + pages + step) % pages)
  }

  return (
    <section
      ref={displayRef}
      id='visitor-display'
      aria-label={`${devices.nl03.code} · ${props.labels.recent}`}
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
          key={props.loaded ? displayedPage : undefined}
          data-bank-turn={animatedPage === displayedPage && props.loaded}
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
          {props.items?.map((visitor) => (
            <button
              key={visitor.userId}
              id={`visitor-${visitor.userId}`}
              type='button'
              aria-label={visitor.label}
              className='grid min-h-0 place-items-center rounded-[1cqw] focus-visible:outline-2! focus-visible:-outline-offset-1!'
              data-lit={props.previewUserId === visitor.userId}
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
              {visitor.avatar}
            </button>
          ))}
        </div>
        <div
          data-ticker=''
          className='mx-[2%] flex min-w-0 items-center justify-between gap-[1em] border-t border-[#ffffff36] font-mono text-[clamp(.75rem,2.88cqw,1rem)] leading-[1.3] font-emphasis tracking-tight'
        >
          {props.failed ? (
            <button
              type='button'
              onClick={() => {
                props.onRetry()
              }}
            >
              <span className='sr-only'>{props.labels.errorFailedToLoadMessages} </span>
              {props.labels.retry}
            </button>
          ) : (
            <span className='truncate'>{readout}</span>
          )}
          <span className='whitespace-nowrap text-[#ff8652]' aria-live='polite'>
            {standby
              ? props.labels.standby
              : props.loaded && (
                  <>
                    <span className='sr-only'>
                      {props.labels.adminPaginationPageOf({ page: displayedPage + 1, total: pages })}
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
          aria-label={label}
          onClick={() => {
            turnPage(step)
          }}
        />
      ))}
    </section>
  )
}
