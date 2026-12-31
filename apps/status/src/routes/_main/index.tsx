import type { Snapshot } from '@/lib/kuma.server'
import type { Service } from '@/lib/status'

import { SignalMonitor } from '@nelsonlaidev/devices/nl12'
import { labels, ServiceState, utc } from '@nelsonlaidev/devices/nl12/readings'
import { cn } from '@nelsonlaidev/ui/cn'
import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { ActivityIcon, RefreshCwIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { IconButton } from '@/components/icon-button'
import { getStatus } from '@/lib/kuma.server'
import { createSeoHead } from '@/lib/seo'
import { freshSnapshot, getServiceState, overallStatus, POLL_INTERVAL } from '@/lib/status'

const initialStatus = createServerFn({ method: 'GET' }).handler(getStatus)

export const Route = createFileRoute('/_main/')({
  loader: async () => initialStatus(),
  head: createSeoHead,
  headers: () => ({ 'Cache-Control': 'private, no-store' }),
  component: RouteComponent,
})

const stateColors = {
  [ServiceState.Down]: 'text-destructive',
  [ServiceState.Operational]: 'text-positive',
  [ServiceState.Pending]: 'text-warning',
  [ServiceState.Maintenance]: 'text-info',
  [ServiceState.Unknown]: 'text-muted-foreground',
} as const

type NoticeProps = {
  title?: string
  role?: React.AriaRole
  children: React.ReactNode
}

function Notice(props: NoticeProps) {
  const { title, role, children } = props

  if (title === undefined) {
    return (
      <p className='mt-6 border-l-2 border-orange pl-4 wrap-anywhere' role={role}>
        {children}
      </p>
    )
  }

  return (
    <article className='mt-6 border-l-2 border-orange pl-4 wrap-anywhere' role={role}>
      <h3 className='text-[1.2rem] leading-heading font-heading tracking-[-.022em]'>{title}</h3>
      {children}
    </article>
  )
}

type StatusSectionProps = {
  title: string
  children: React.ReactNode
}

function StatusSection(props: StatusSectionProps) {
  const { title, children } = props

  return (
    <section className='relative mt-[clamp(2.5rem,4vw,4rem)] border-t pt-8 before:absolute before:-top-1 before:left-0 before:h-2 before:border-l before:border-current before:opacity-36 compact:pt-6'>
      <h2 className='mb-5 text-[clamp(1.6rem,2.45vw,2.15rem)] leading-heading font-heading tracking-heading'>
        {title}
      </h2>
      {children}
    </section>
  )
}

type StatusDotProps = {
  state: keyof typeof stateColors
  className?: string
}

function StatusDot(props: StatusDotProps) {
  const { state, className } = props

  return <span className={cn('size-[.54em] flex-none rounded-full bg-current', stateColors[state], className)} />
}

type IncidentProps = {
  incident: Snapshot['incidents'][number]
}

function Incident(props: IncidentProps) {
  const { incident } = props

  const date = new Date(incident.createdDate).toISOString()

  return (
    <Notice title={incident.title}>
      <p className='mt-1 text-sm text-muted-foreground'>
        {incident.active ? 'Active' : 'Resolved'} ·{' '}
        <time dateTime={date}>
          {date.slice(0, 10)} · {utc(incident.createdDate)}
        </time>
      </p>
      {incident.content && <p className='mt-3 whitespace-pre-wrap'>{incident.content}</p>}
    </Notice>
  )
}

type ServiceRowProps = {
  service: Service
  now: number
  active: boolean
  onSelect: (id: number) => void
}

function ServiceRow(props: ServiceRowProps) {
  const { service, now, active, onSelect } = props

  const state = getServiceState(service, now)
  let percentage = '—'

  if (service.uptime !== null) {
    // Avoid rounding a short outage up to perfect uptime.
    percentage = service.uptime === 1 ? '100%' : `${Math.min(service.uptime * 100, 99.99).toFixed(2)}%`
  }

  return (
    <button
      type='button'
      className='grid min-h-[4.3rem] w-full grid-cols-[26%_1fr_15%_17%] items-center border-t text-left text-body hover:bg-surface narrow:grid-cols-[31%_1fr_16%_20%] compact:grid-cols-[1fr_auto] compact:gap-x-[.3rem] compact:gap-y-[.65rem] compact:py-4'
      aria-pressed={active}
      aria-controls='nl12'
      onClick={() => {
        onSelect(service.id)
        document.querySelector('#nl12')?.scrollIntoView({ block: 'nearest' })
      }}
    >
      <span className='flex items-center gap-[.55rem] pr-4 font-medium wrap-anywhere'>
        {service.name}
        {active && <ActivityIcon className='shrink-0 text-orange' size={16} aria-hidden='true' />}
      </span>
      <span className='flex h-6.5 items-center gap-px compact:col-span-2 compact:row-start-2 compact:h-5.5'>
        <span className='sr-only'>
          {service.checks.length} recent {service.checks.length === 1 ? 'check' : 'checks'}
        </span>
        {service.checks.map((beat) => (
          <i
            key={beat.time}
            className={cn(
              stateColors[beat.status],
              'h-full max-w-1.5 flex-1 rounded-[1px] bg-current',
              beat.status === ServiceState.Operational && 'opacity-64 hover:opacity-100',
            )}
            title={`${utc(beat.time)} · ${labels[beat.status]}`}
          />
        ))}
        {service.checks.length === 0 && <span className='text-sm text-muted-foreground'>No checks yet</span>}
      </span>
      <span className='text-right font-mono text-[.87rem]/[normal] tracking-subheading compact:col-span-2 compact:row-start-3 compact:text-left compact:text-[.8rem] compact:text-muted-foreground'>
        <span className='hidden font-sans compact:inline'>24h uptime </span>
        {percentage}
      </span>
      <span
        className={cn(
          stateColors[state],
          'flex items-center gap-[.55rem] justify-self-end text-detail font-medium compact:col-start-2 compact:row-start-1 compact:text-[.82rem]',
        )}
      >
        <StatusDot state={state} />
        {labels[state]}
      </span>
    </button>
  )
}

function useStatus(initial: Awaited<ReturnType<typeof getStatus>>) {
  const [status, setStatus] = useState(initial)
  const [busy, setBusy] = useState(false)
  const pendingRef = useRef(false)

  const refresh = useCallback(async () => {
    if (pendingRef.current) return

    pendingRef.current = true
    setBusy(true)

    try {
      const response = await fetch('/api/status', { signal: AbortSignal.timeout(9000) })

      if (!response.ok && response.status !== 503) {
        throw new Error('Refresh failed')
      }

      const data = (await response.json()) as typeof initial

      if (typeof data.now !== 'number' || typeof data.failed !== 'boolean' || !('snapshot' in data)) {
        throw new Error('Invalid status response')
      }

      setStatus(data)
    } catch {
      const now = Date.now()

      setStatus(({ snapshot }) => ({
        snapshot: freshSnapshot(snapshot, now),
        failed: true,
        now,
      }))
    } finally {
      pendingRef.current = false
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    const timer = globalThis.setInterval(() => {
      void refresh()
    }, POLL_INTERVAL)

    return () => {
      globalThis.clearInterval(timer)
    }
  }, [refresh])

  return { status, busy, refresh }
}

function RouteComponent() {
  const initial = Route.useLoaderData()
  const { status, busy, refresh } = useStatus(initial)
  const [selected, setSelected] = useState<number>()

  const { snapshot, failed, now } = status
  const summary = overallStatus(snapshot, now, failed)

  const services = snapshot?.groups.flatMap((group) => group.services) ?? []
  const current = services.find((item) => item.id === selected) ?? services[0]

  return (
    <>
      <h1 className='ml-[-0.056em] text-[clamp(3.6rem,6.2vw,5.6rem)] leading-display font-heading tracking-display after:ml-[.063em] after:inline-block after:size-[.117em] after:rounded-[20%] after:bg-orange compact:text-[clamp(2.65rem,12vw,4.35rem)]'>
        Status
      </h1>

      <div className='mt-[1.1rem] flex flex-wrap items-center justify-between text-[clamp(1.1rem,1.42vw,1.25rem)] compact:mt-4 compact:flex-col compact:items-start'>
        <p aria-live='polite' className='flex items-center gap-3'>
          <StatusDot state={summary.state} className='ml-1 ring-4 ring-current/11' />
          {summary.label}
        </p>
        <div className='flex items-center gap-2 text-sm text-muted-foreground compact:w-full compact:justify-between'>
          {snapshot && (
            <span>
              {failed ? 'Last update' : 'Updated'} {failed && new Date(snapshot.fetchedAt).toISOString().slice(0, 10)}{' '}
              {utc(snapshot.fetchedAt)}
            </span>
          )}
          <IconButton aria-label='Refresh status' title='Refresh status' disabled={busy} onClick={refresh}>
            <RefreshCwIcon size={16} className={cn(busy && 'motion-safe:animate-spin')} />
          </IconButton>
        </div>
      </div>

      {failed && (
        <Notice role='alert'>
          {snapshot
            ? 'Showing the last known readings. Current service status is unconfirmed.'
            : 'Monitoring data could not be loaded.'}{' '}
          Retrying automatically.
        </Notice>
      )}

      {snapshot?.incidents.map((incident) => (
        <Incident key={incident.id} incident={incident} />
      ))}

      {snapshot?.maintenance.map((item) => (
        <Notice key={item.id} title={`Maintenance · ${item.title}`}>
          <p className='mt-2 whitespace-pre-wrap'>{item.description}</p>
        </Notice>
      ))}

      {current && <SignalMonitor service={current} services={services} onSelect={setSelected} />}

      {snapshot?.groups.map((group) => (
        <StatusSection key={group.id} title={group.name}>
          <div
            className='grid w-full grid-cols-[26%_1fr_15%_17%] items-center pb-[.65rem] text-left text-[.85rem] text-muted-foreground narrow:grid-cols-[31%_1fr_16%_20%] compact:hidden'
            aria-hidden='true'
          >
            <span>Service</span>
            <span>Recent checks</span>
            <span className='text-right'>24h uptime</span>
            <span className='text-right'>Status</span>
          </div>
          {group.services.map((service) => (
            <ServiceRow
              key={service.id}
              service={service}
              now={now}
              active={service.id === current?.id}
              onSelect={setSelected}
            />
          ))}
        </StatusSection>
      ))}

      {snapshot && (
        <StatusSection title='Recent incidents'>
          {snapshot.history?.length ? (
            snapshot.history.map((incident) => <Incident key={incident.id} incident={incident} />)
          ) : (
            <p className='text-muted-foreground'>
              {snapshot.history ? 'No recent incidents reported.' : 'Incident history is unavailable.'}
            </p>
          )}
        </StatusSection>
      )}
    </>
  )
}
