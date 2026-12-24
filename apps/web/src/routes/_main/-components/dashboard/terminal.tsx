import './terminal.css'

import { css } from '@detent/ui/css'
import { SiGithub } from '@icons-pack/react-simple-icons'
import { CodeXmlIcon, GlobeIcon, MusicIcon } from 'lucide-react'
import { useId, useMemo, useRef, useState } from 'react'

import { useDeviceEntry } from '@/features/pages/use-device-entry'
import { devices } from '@/lib/devices'
import { placement } from '@/lib/projection'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import wide from './nl04.json'
import compact from './nl04-compact.json'

const spans = [7, 30, 90]
const buttons = ['key0', 'key1', 'key2', 'key3'] as const

function panelPosition(part: Exclude<keyof typeof wide, 'size'>) {
  const desktop = placement(wide.size, wide[part])
  const mobile = placement(compact.size, compact[part])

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

type Day = { date: string; value: number }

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

function History(props: { days: Day[]; status: string | undefined; hours: boolean; span: number; label: string }) {
  const { days, hours, span } = props

  const [cursor, setCursor] = useState<number>()
  const locale = getLocale()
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
    : (props.status ?? m.common_loading())

  function scan(event: React.PointerEvent<HTMLInputElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!event.isPrimary || rect.width <= 0) return

    setCursor(Math.max(0, Math.min(span - 1, Math.round(((event.clientX - rect.left) / rect.width) * (span - 1)))))
  }

  return (
    <div data-part='history'>
      <div data-part='period'>
        <span>{m.dashboard_time_span({ days: span })}</span>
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
              {[0, 1, 2, 3].map((n) => (
                <span key={n}>{date.format(new Date(days[Math.round((n * (span - 1)) / 3)]?.date ?? ''))}</span>
              ))}
            </span>
            <input
              type='range'
              min={1}
              max={span}
              aria-label={`${m.dashboard_graph()} · ${props.label}`}
              aria-valuetext={text}
              value={index + 1}
              className={css({
                cursor: 'crosshair',
                inset: '0',
                position: 'absolute',
                boxSize: 'full',
                opacity: 0,
                touchAction: 'pan-y',
              })}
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

export function DashboardTerminal(props: { series: Array<Day[] | undefined> }) {
  const { series } = props
  const [channel, setChannel] = useState(0)
  const panelRef = useRef<HTMLFieldSetElement>(null)
  const [range, setRange] = useState(1)
  const dragRef = useRef<{ x: number; y: number; from: number; moved: boolean } | null>(null)
  const span = spans[range] ?? 30
  const rows = series[channel] ?? []
  const unavailable = rows.length > 0 ? m.dashboard_unavailable() : m.dashboard_no_signal()
  const days = rows.length >= span ? rows.slice(-span) : []
  useDeviceEntry(panelRef, 'history', days.length > 0)

  const sum = (list: Day[]) => list.reduce((acc, d) => acc + d.value, 0)
  const previous = rows.length >= 2 * span ? sum(rows.slice(-2 * span, -span)) : 0
  const total = sum(days)
  const locale = getLocale()
  const change = previous
    ? `${((total / previous - 1) * 100).toLocaleString(locale, { signDisplay: 'always', maximumFractionDigits: 1 })}%`
    : '—'
  const formatter = useReadingFormat(locale, channel === 1)
  const label = [m.dashboard_page_views(), m.dashboard_code_time(), m.dashboard_contributions(), m.dashboard_plays()]
  const names = [m.dashboard_web(), m.dashboard_code(), 'GitHub', m.common_music()]
  const icons = [GlobeIcon, CodeXmlIcon, SiGithub, MusicIcon]

  return (
    <fieldset ref={panelRef} className={css({ minWidth: '0' })} id='nl04' aria-label={devices.nl04.code}>
      <picture>
        <source media='(max-width:740px)' srcSet='/images/devices/nl04-compact.webp' />
        <img width={wide.size[0]} height={wide.size[1]} fetchPriority='high' alt='' src={devices.nl04.src} />
      </picture>
      <div data-plate='screen' style={panelPosition('screen')}>
        <div data-part='readings' aria-live='polite'>
          <span data-part='signal'>{label[channel]}</span>
          <strong>{days.length > 0 ? formatter.format(total) : '—'}</strong>
          {days.length > 0 && (
            <div data-part='delta'>
              <b>{change}</b>
              <span>{m.dashboard_comparison({ days: span })}</span>
            </div>
          )}
        </div>
        <History
          status={series[channel] === undefined ? undefined : unavailable}
          label={label[channel] ?? ''}
          key={`${channel}-${span}`}
          days={days}
          hours={channel === 1}
          span={span}
        />
      </div>
      {buttons.map((key, index) => {
        const Icon = icons[index] ?? GlobeIcon
        return (
          <button
            key={key}
            type='button'
            data-plate={key}
            data-part='source'
            aria-pressed={channel === index}
            onClick={() => {
              setChannel(index)
            }}
            style={panelPosition(key)}
          >
            <Icon aria-hidden='true' />
            <span>{names[index]}</span>
            <i />
          </button>
        )
      })}
      <div data-plate='dial' style={panelPosition('dial')}>
        <input
          type='range'
          min={0}
          max={2}
          value={range}
          className={css({
            cursor: 'grab',
            inset: '0',
            position: 'absolute',
            boxSize: 'full',
            opacity: 0,
            touchAction: 'none',
            _active: { cursor: 'grabbing' },
          })}
          title={m.dashboard_dial_help()}
          aria-label={m.dashboard_dial_help()}
          aria-valuetext={m.dashboard_time_span({ days: span })}
          onChange={(event) => {
            if (!dragRef.current) setRange(event.currentTarget.valueAsNumber)
          }}
          onKeyDown={(event) => {
            const keys: Record<string, number> = {
              Home: 0,
              End: 2,
              ArrowLeft: range - 1,
              ArrowDown: range - 1,
              ArrowUp: range + 1,
              ArrowRight: range + 1,
              Enter: (range + 1) % 3,
              ' ': (range + 1) % 3,
            }
            const next = keys[event.key]
            if (next === undefined) return

            event.preventDefault()
            setRange(Math.max(0, Math.min(2, next)))
          }}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return
            event.preventDefault()
            event.currentTarget.focus()

            event.currentTarget.setPointerCapture(event.pointerId)
            dragRef.current = { x: event.clientX, y: event.clientY, from: range, moved: false }
          }}
          onPointerMove={(event) => {
            const start = dragRef.current
            if (!start || !event.currentTarget.hasPointerCapture(event.pointerId)) return

            const dx = event.clientX - start.x
            const dy = start.y - event.clientY
            const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy

            if (Math.abs(delta) > 5) start.moved = true
            if (start.moved)
              setRange(
                Math.max(
                  0,
                  Math.min(2, start.from + Math.round(delta / Math.max(20, event.currentTarget.offsetWidth * 0.29))),
                ),
              )
          }}
          onPointerUp={(event) => {
            if (dragRef.current && !dragRef.current.moved && event.currentTarget.hasPointerCapture(event.pointerId))
              setRange((range + 1) % 3)
          }}
          onLostPointerCapture={() => {
            dragRef.current = null
          }}
        />
        <i
          className={css({
            _motionSafe: {
              transitionDuration: '[210ms]',
              transitionProperty: 'transform, translate, scale, rotate',
              transitionTimingFunction: '[cubic-bezier(.28, .72, .34, 1.3)]',
            },
          })}
          style={{ transform: `rotate(${((range - 1) * 180 * 10) / 28}deg)` }}
        />
      </div>
    </fieldset>
  )
}
