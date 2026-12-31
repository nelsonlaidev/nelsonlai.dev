import './terminal.css'

import { SiGithub } from '@icons-pack/react-simple-icons'
import { devices } from '@nelsonlaidev/devices'
import { placement } from '@nelsonlaidev/devices/projection'
import projection from '@nelsonlaidev/devices/projections/nl04.json'
import compactProjection from '@nelsonlaidev/devices/projections/nl04-compact.json'
import { dialIndexForKey } from '@nelsonlaidev/devices/rotary-dial'
import { useDeviceEntry } from '@nelsonlaidev/devices/use-device-entry'
import { createRange } from '@nelsonlaidev/utils'
import { CodeXmlIcon, GlobeIcon, MusicIcon } from 'lucide-react'
import { useId, useMemo, useRef, useState } from 'react'

type Labels = {
  loading: string
  music: string
  code: string
  codeTime: string
  comparison: (input: { days: number }) => string
  contributions: string
  dialHelp: string
  graph: string
  noSignal: string
  pageViews: string
  timeSpan: (input: { days: number }) => string
  unavailable: string
  web: string
}

const spans = [7, 30, 90] as const
const channels = [
  { source: 'traffic', key: 'key0', name: 'web', label: 'pageViews', icon: GlobeIcon },
  { source: 'coding', key: 'key1', name: 'code', label: 'codeTime', icon: CodeXmlIcon },
  { source: 'github', key: 'key2', name: 'GitHub', label: 'contributions', icon: SiGithub },
] as const

type Channel = (typeof channels)[number]
type Day = { date: string; value: number }

function panelPosition(part: Exclude<keyof typeof projection, 'size'>) {
  const desktop = placement(projection.size, projection[part])
  const mobile = placement(compactProjection.size, compactProjection[part])

  return {
    '--x': desktop.left,
    '--y': desktop.top,
    '--w': desktop.width,
    '--h': desktop.height,
    '--sx': mobile.left,
    '--sy': mobile.top,
    '--sw': mobile.width,
    '--sh': mobile.height,
  } as React.CSSProperties
}

function sumDays(days: Day[]) {
  return days.reduce((total, day) => total + day.value, 0)
}

function useReadingFormat(locale: string, hours: boolean) {
  return useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        maximumFractionDigits: 1,
        ...(hours && { style: 'unit', unit: 'hour', unitDisplay: 'narrow' }),
      }),
    [locale, hours],
  )
}

function History(props: {
  labels: Labels
  locale: string
  days: Day[]
  status: string | undefined
  hours: boolean
  span: number
  label: string
}) {
  const { days, hours, span } = props

  const [cursor, setCursor] = useState<number>()
  const locale = props.locale
  const gradientId = useId()
  const formatter = useReadingFormat(locale, hours)
  const date = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'Asia/Hong_Kong' }),
    [locale],
  )
  const ceiling = Math.max(1, ...days.map((d) => d.value)) * 1.12
  const points = days.map((day) => 100 - (day.value / ceiling) * 100)
  const step = 100 / (span - 1)
  const line = points
    .map((y, i) =>
      i === 0 ? `M0 ${y}` : `C${(i - 0.64) * step} ${points[i - 1]},${(i - 0.36) * step} ${y},${i * step} ${y}`,
    )
    .join('')
  const index = cursor ?? span - 1
  const reading = days[index]
  const text = reading
    ? `${date.format(new Date(reading.date))} · ${formatter.format(reading.value)}`
    : (props.status ?? props.labels.loading)

  function scan(event: React.PointerEvent<HTMLInputElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!event.isPrimary || rect.width <= 0) return

    const position = (event.clientX - rect.left) / rect.width
    const dayIndex = Math.round(position * (span - 1))
    setCursor(Math.max(0, Math.min(span - 1, dayIndex)))
  }

  return (
    <div data-part='history'>
      <div data-part='period'>
        <span>{props.labels.timeSpan({ days: span })}</span>
        <span data-value='' aria-live={reading ? undefined : 'polite'}>
          {text}
        </span>
      </div>
      <div data-part='plot'>
        {reading && (
          <>
            <svg viewBox='0 0 100 100' preserveAspectRatio='none' aria-hidden='true'>
              <defs>
                <linearGradient id={gradientId} x2='0' y2='1'>
                  <stop stopColor='#ff6e27' stopOpacity='.48' />
                  <stop offset='1' stopColor='#ff5514' stopOpacity='.015' />
                </linearGradient>
              </defs>
              <path d={`${line}V100H0Z`} fill={`url(#${gradientId})`} />
              <path d={line} data-part='trace' vectorEffect='non-scaling-stroke' />
            </svg>
            <span data-part='cursor' style={{ left: `${index * step}%` }}>
              <i style={{ top: `${points[index]}%` }} />
            </span>
            <span data-part='dates'>
              {createRange(4).map((n) => (
                <span key={n}>{date.format(new Date(days[Math.round((n * (span - 1)) / 3)]?.date ?? ''))}</span>
              ))}
            </span>
            <input
              type='range'
              min={1}
              max={span}
              aria-label={`${props.labels.graph} · ${props.label}`}
              aria-valuetext={text}
              value={index + 1}
              className='absolute inset-0 size-full cursor-crosshair touch-pan-y opacity-0'
              onChange={(event) => {
                setCursor(event.currentTarget.valueAsNumber - 1)
              }}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return

                event.preventDefault()
                event.currentTarget.focus({ preventScroll: true })
                if (event.pointerType !== 'mouse') event.currentTarget.setPointerCapture(event.pointerId)
                scan(event)
              }}
              onPointerMove={scan}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') setCursor(undefined)
              }}
            />
          </>
        )}
        {!reading && props.status && (
          <svg data-part='idle' viewBox='0 0 180 40' aria-hidden='true'>
            <path d='M0 20H72M108 20H180' stroke='#ff824b' strokeDasharray='2 4' opacity='.65' />
            <path d='M80 28v-4m6 4v-9m6 9V14m6 14V9' stroke='#ffffff6b' strokeWidth='3' />
            <path d='M78 8l24 24' stroke='#121212' strokeWidth='5' />
            <path d='M78 8l24 24' stroke='#ff824b' strokeWidth='2' />
          </svg>
        )}
      </div>
    </div>
  )
}

// An undefined series is still loading. An empty one has no readings to show.
type DashboardTerminalProps = {
  labels: Labels
  locale: string
  series: Record<Channel['source'], Day[] | undefined>
}

export function DashboardTerminal(props: DashboardTerminalProps) {
  const { series } = props
  const [channel, setChannel] = useState<Channel>(channels[0])
  const panelRef = useRef<HTMLFieldSetElement>(null)
  const [spanIndex, setSpanIndex] = useState(1)
  const span = spans[spanIndex] ?? 30
  const readings = series[channel.source]
  const rows = readings ?? []
  const unavailable = rows.length > 0 ? props.labels.unavailable : props.labels.noSignal
  const days = rows.length >= span ? rows.slice(-span) : []
  useDeviceEntry(panelRef, 'history', days.length > 0)

  const previous = rows.length >= 2 * span ? sumDays(rows.slice(-2 * span, -span)) : 0
  const total = sumDays(days)
  const locale = props.locale
  const change = previous
    ? `${((total / previous - 1) * 100).toLocaleString(locale, { signDisplay: 'always', maximumFractionDigits: 1 })}%`
    : '—'
  const hours = channel.source === 'coding'
  const formatter = useReadingFormat(locale, hours)
  const label = props.labels[channel.label]

  return (
    <fieldset ref={panelRef} className='min-w-0' id='nl04' aria-label={devices.nl04.code}>
      <picture>
        <source media='(max-width:740px)' srcSet={devices.nl04.compact} />
        <img
          width={projection.size[0]}
          height={projection.size[1]}
          fetchPriority='high'
          alt=''
          src={devices.nl04.src}
        />
      </picture>
      <div data-plate='screen' style={panelPosition('screen')}>
        <div data-part='readings' aria-live='polite'>
          <span data-part='signal'>{label}</span>
          <strong>{days.length > 0 ? formatter.format(total) : '—'}</strong>
          {days.length > 0 && (
            <div data-part='delta'>
              <b>{change}</b>
              <span>{props.labels.comparison({ days: span })}</span>
            </div>
          )}
        </div>
        <History
          labels={props.labels}
          locale={locale}
          status={readings === undefined ? undefined : unavailable}
          label={label}
          key={`${channel.source}-${span}`}
          days={days}
          hours={hours}
          span={span}
        />
      </div>
      {channels.map((item) => {
        const { key, name, icon: Icon } = item
        return (
          <button
            key={key}
            type='button'
            data-plate={key}
            data-part='source'
            aria-pressed={channel.source === item.source}
            onClick={() => {
              setChannel(item)
            }}
            style={panelPosition(key)}
          >
            <Icon aria-hidden='true' />
            <span>{name === 'GitHub' ? name : props.labels[name]}</span>
            <i />
          </button>
        )
      })}
      <button
        type='button'
        data-plate='key3'
        data-part='source'
        style={panelPosition('key3')}
        onClick={() => {
          const section = document.querySelector<HTMLElement>('#music')
          section?.focus({ preventScroll: true })
          section?.scrollIntoView({ block: 'center' })
        }}
      >
        <MusicIcon aria-hidden='true' />
        <span>{props.labels.music}</span>
        <i />
      </button>
      <DashboardDial labels={props.labels} index={spanIndex} span={span} onChange={setSpanIndex} />
    </fieldset>
  )
}

function DashboardDial(props: { labels: Labels; index: number; span: number; onChange: (index: number) => void }) {
  const { index, span, onChange } = props
  const lastIndex = spans.length - 1
  const nextIndex = (index + 1) % spans.length
  const dragRef = useRef<{ x: number; y: number; startIndex: number; axis?: 'x' | 'y' } | null>(null)

  return (
    <div data-plate='dial' style={panelPosition('dial')}>
      <input
        type='range'
        min={0}
        max={lastIndex}
        value={index}
        className='absolute inset-0 size-full cursor-grab touch-none opacity-0 active:cursor-grabbing'
        title={props.labels.dialHelp}
        aria-label={props.labels.dialHelp}
        aria-valuetext={props.labels.timeSpan({ days: span })}
        onChange={(event) => {
          if (!dragRef.current) onChange(event.currentTarget.valueAsNumber)
        }}
        onKeyDown={(event) => {
          const advance = event.key === 'Enter' || event.key === ' '
          const next = advance ? nextIndex : dialIndexForKey(event.key, index, spans.length)
          if (next === null) return

          event.preventDefault()
          onChange(Math.max(0, Math.min(lastIndex, next)))
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return
          event.preventDefault()
          event.currentTarget.focus()

          event.currentTarget.setPointerCapture(event.pointerId)
          dragRef.current = { x: event.clientX, y: event.clientY, startIndex: index }
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current
          if (!drag || !event.currentTarget.hasPointerCapture(event.pointerId)) return

          // Lock the dominant axis once the drag clears the tap threshold.
          const dx = event.clientX - drag.x
          const dy = drag.y - event.clientY
          if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) <= 5) return
          drag.axis ??= Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
          const distance = drag.axis === 'x' ? dx : dy
          const stepWidth = Math.max(20, event.currentTarget.offsetWidth * 0.29)
          const steps = Math.round(distance / stepWidth)
          onChange(Math.max(0, Math.min(lastIndex, drag.startIndex + steps)))
        }}
        onPointerUp={(event) => {
          const drag = dragRef.current
          if (drag && !drag.axis && event.currentTarget.hasPointerCapture(event.pointerId)) {
            onChange(nextIndex)
          }
        }}
        onLostPointerCapture={() => {
          dragRef.current = null
        }}
      />
      <i
        className='motion-safe:transition-transform motion-safe:duration-210 motion-safe:ease-[cubic-bezier(.28,.72,.34,1.3)]'
        style={{ transform: `rotate(${((index - 1) * 180 * 10) / 28}deg)` }}
      />
    </div>
  )
}
