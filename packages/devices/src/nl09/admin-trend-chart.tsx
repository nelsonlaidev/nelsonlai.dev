import { devices } from '@nelsonlaidev/devices'
import projection from '@nelsonlaidev/devices/projections/nl09.json'
import compactProjection from '@nelsonlaidev/devices/projections/nl09-compact.json'
import { dialIndexForKey } from '@nelsonlaidev/devices/rotary-dial'
import { cn } from '@nelsonlaidev/ui/cn'
import { createRange } from '@nelsonlaidev/utils'
import { useId, useMemo, useRef, useState } from 'react'

type Labels = {
  bar: string
  daily: string
  dashboardStatsComments: string
  dashboardStatsMessages: string
  dashboardTrendsLastNDays: (input: { days: number }) => string
  dashboardTrendsNoData: string
  dashboardTrendsTitle: string
  hint: string
  line: string
  range: string
}

const { nl09 } = devices
export const periods = [7, 30, 90] as const
const series = ['comments', 'messages'] as const
type Series = (typeof series)[number]

// These models use percentage bounds instead of the affine matrices on NL–01.
function monitorPart(part: keyof typeof projection) {
  const [left, top, width, height] = projection[part]
  const [mobileLeft, mobileTop, mobileWidth, mobileHeight] = compactProjection[part]

  return {
    '--x': `${left}%`,
    '--y': `${top}%`,
    '--w': `${width}%`,
    '--h': `${height}%`,
    '--mx': `${mobileLeft}%`,
    '--my': `${mobileTop}%`,
    '--mw': `${mobileWidth}%`,
    '--mh': `${mobileHeight}%`,
  } as React.CSSProperties
}

export function AdminTrendChart(props: {
  periodIndex: number
  onPeriodChange: (index: number) => void
  data?: ActivityPlotProps['days']
  status: React.ReactNode
  labels: Labels
  locale: string
}) {
  const { periodIndex, onPeriodChange: setPeriodIndex } = props
  const days = periods[periodIndex] ?? 30
  const [mode, setMode] = useState<'line' | 'bar'>('line')
  const [hiddenSeries, setHiddenSeries] = useState<Series | null>(null)
  const [drawn, setDrawn] = useState(false)
  const labels = {
    comments: { label: props.labels.dashboardStatsComments, color: '#ff6428' },
    messages: { label: props.labels.dashboardStatsMessages, color: '#ebebea' },
  }
  const period = props.labels.dashboardTrendsLastNDays({ days })

  return (
    <section
      aria-label={props.labels.dashboardTrendsTitle}
      data-monitor-ready={drawn}
      onAnimationEnd={(event) => {
        if (event.animationName === 'monitor-draw') setDrawn(true)
      }}
      className='@container relative isolate mx-[-0.2%] text-white select-none before:absolute before:inset-[2.4%_1%_1.5%] before:-z-10 before:rounded-[2cqw] before:bg-[#222] before:shadow-[0_2px_6px_#16151445,0_9px_13px_-5px_#211b1444,0_24px_34px_-15px_#1a17134a] max-[701px]:before:rounded-[4.3cqw]'
    >
      <picture className='pointer-events-none block'>
        <source
          media='(max-width:700px)'
          srcSet={nl09.compact}
          width={nl09.compactSize[0]}
          height={nl09.compactSize[1]}
        />
        <img
          src={nl09.src}
          alt=''
          className='h-auto w-full'
          width={nl09.size[0]}
          height={nl09.size[1]}
          fetchPriority='high'
        />
      </picture>

      <div
        style={monitorPart('screen')}
        className={cn(
          'absolute top-(--y) left-(--x) h-(--h) w-(--w) shadow-[inset_0_0_6px_#000,0_0_0_1px_#0b0b0b] after:pointer-events-none after:absolute after:inset-0 after:bg-[radial-gradient(#ffffff09_.6px,transparent_.8px)] after:bg-size-[3px_3px] max-[701px]:top-(--my) max-[701px]:left-(--mx) max-[701px]:h-(--mh) max-[701px]:w-(--mw)',
          'overflow-hidden rounded-[1.2cqw] bg-[radial-gradient(ellipse_at_0_0,#262729,transparent_61%),linear-gradient(162deg,#101113,#0a0a0a_89%)] max-[701px]:rounded-[2.6cqw]',
        )}
      >
        <div className='flex items-center gap-[1.35cqw] px-[2.55cqw] pt-[1.9cqw] max-[701px]:flex-wrap max-[701px]:gap-[3cqw] max-[701px]:px-[5cqw] max-[701px]:pt-[3.6cqw]'>
          <h2 className='text-[clamp(15px,2.04cqw,24px)] leading-[1.2] font-[535] tracking-subheading max-[701px]:text-[clamp(14px,4.2cqw,19px)]'>
            {props.labels.dashboardTrendsTitle}
          </h2>
          <span className='border-l border-[#ffffff40] pl-[1.3cqw] font-mono text-[clamp(11px,1.28cqw,16px)] leading-[normal] whitespace-nowrap text-[#b7b7b6] max-[701px]:pl-[3cqw] max-[701px]:text-[3.2cqw]'>
            {period}
          </span>
          <div className='ml-auto flex gap-[1.6cqw] max-[701px]:absolute max-[701px]:top-[19%] max-[701px]:left-[5cqw] max-[701px]:gap-[3cqw]'>
            {series.map((key) => (
              <button
                type='button'
                key={key}
                aria-pressed={hiddenSeries !== key}
                className='flex min-h-6 items-center gap-[.65cqw] rounded-control text-[clamp(12px,1.42cqw,16px)] font-[445] aria-[pressed=false]:line-through aria-[pressed=false]:opacity-62 max-[701px]:gap-[1.4cqw] max-[701px]:text-[clamp(11px,3.35cqw,15px)]'
                onClick={() => {
                  setHiddenSeries(hiddenSeries === key ? null : key)
                }}
              >
                <i
                  className={cn(
                    'size-[.77cqw] rounded-full max-[701px]:size-[1.65cqw]',
                    key === 'comments' ? 'bg-[#ff6428] shadow-[0_0_8px_#ff64284a]' : 'bg-[#eee]',
                  )}
                />
                {labels[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className='absolute inset-[27.5%_5.5%_17%_8.7%] grid place-items-center font-mono text-[clamp(10px,1.2cqw,14px)] leading-[normal] text-[#b4b5b7] max-[701px]:inset-[39%_10%_18%_12%] max-[701px]:text-[clamp(9px,2.82cqw,13px)]'>
          {props.status}
          {props.data?.length === 0 && props.labels.dashboardTrendsNoData}
          {props.data && props.data.length > 0 && (
            <ActivityPlot
              locale={props.locale}
              daily={props.labels.daily}
              key={`${days}-${mode}-${hiddenSeries ?? 'all'}`}
              days={props.data}
              mode={mode}
              labels={labels}
              visible={series.filter((key) => hiddenSeries !== key)}
            />
          )}
        </div>
      </div>

      <PeriodDial labels={props.labels} index={periodIndex} period={period} onChange={setPeriodIndex} />

      {(['line', 'bar'] as const).map((key) => (
        <button
          key={key}
          type='button'
          aria-pressed={mode === key}
          aria-label={key === 'line' ? props.labels.line : props.labels.bar}
          className={cn(
            'absolute top-(--y) left-(--x) h-(--h) w-(--w) translate-none rounded-[1cqw] hover:bg-[#ffffff12] active:bg-[#0002] active:shadow-[inset_0_4px_5px_#0006] max-[701px]:top-(--my) max-[701px]:left-(--mx) max-[701px]:h-(--mh) max-[701px]:w-(--mw) max-[701px]:rounded-[2.4cqw]',
            'aria-pressed:before:absolute aria-pressed:before:top-[12%] aria-pressed:before:right-[11%] aria-pressed:before:size-[.48cqw] aria-pressed:before:rounded-full aria-pressed:before:shadow-[0_0_3px_#fff7,0_0_0_1px_#0002] max-[701px]:aria-pressed:before:size-[1cqw]',
            key === 'line' ? 'before:bg-[#ff591e]' : 'before:bg-white',
          )}
          style={monitorPart(key)}
          onClick={() => {
            setMode(key)
          }}
        />
      ))}
      <output className='sr-only'>
        {period}, {mode === 'line' ? props.labels.line : props.labels.bar}
      </output>
    </section>
  )
}

function PeriodDial(props: { labels: Labels; index: number; period: string; onChange: (index: number) => void }) {
  const { index, period, onChange } = props
  const lastIndex = periods.length - 1
  const nextIndex = (index + 1) % periods.length
  const dragRef = useRef<{ x: number; y: number; startIndex: number; moved: boolean } | null>(null)

  return (
    <button
      type='button'
      style={{ ...monitorPart('dial'), transform: `rotate(${String((index - 1) * 60)}deg)` }}
      aria-label={`${props.labels.range} · ${period}`}
      title={props.labels.hint}
      className='absolute top-(--y) left-(--x) h-(--h) w-(--w) translate-none cursor-grab touch-none rounded-full active:cursor-grabbing active:transition-none motion-safe:transition-transform motion-safe:duration-290 motion-safe:ease-[cubic-bezier(.23,.81,.33,1.21)] max-[701px]:top-(--my) max-[701px]:left-(--mx) max-[701px]:h-(--mh) max-[701px]:w-(--mw)'
      onPointerDown={(event) => {
        if (event.button !== 0 || !event.isPrimary) return
        event.currentTarget.setPointerCapture(event.pointerId)
        dragRef.current = { x: event.clientX, y: event.clientY, startIndex: index, moved: false }
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current
        const width = event.currentTarget.clientWidth
        if (!drag || width <= 0) return

        // Dragging up or right advances the dial. Once dragged, release is no longer a click.
        const distance = event.clientX - drag.x + drag.y - event.clientY
        if (!drag.moved && Math.abs(distance) <= 5) return

        drag.moved = true
        const steps = Math.round(distance / (width * 0.37))
        onChange(Math.max(0, Math.min(lastIndex, drag.startIndex + steps)))
      }}
      onPointerCancel={() => {
        dragRef.current = null
      }}
      onPointerUp={() => {
        if (dragRef.current && !dragRef.current.moved) onChange(nextIndex)
        dragRef.current = null
      }}
      onClick={(event) => {
        if (!event.detail && !dragRef.current) onChange(nextIndex)
      }}
      onKeyDown={(event) => {
        const next = dialIndexForKey(event.key, index, periods.length)
        if (next === null) return

        event.preventDefault()
        onChange(Math.min(lastIndex, Math.max(0, next)))
      }}
    >
      <i className='absolute top-[9%] left-[47.9%] h-[24%] w-[4.2%] rounded-full bg-[#ff621e] shadow-[0_0_0_1px_#16161677,inset_0_1px_2px_#fff5,0_0_6px_#ec43062b]' />
    </button>
  )
}

type ActivityPlotProps = {
  locale: string
  daily: string
  days: Array<{ date: string; comments: number; messages: number }>
  mode: 'bar' | 'line'
  visible: Series[]
  labels: Record<Series, { label: string; color: string }>
}

function ActivityPlot(props: ActivityPlotProps) {
  const { days, mode, visible, labels } = props
  const [cursor, setCursor] = useState(days.length - 1)
  const [inspecting, setInspecting] = useState(false)
  const locale = props.locale
  const gradientId = useId()
  const date = useMemo(
    () => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'short', day: 'numeric' }),
    [locale],
  )

  // NL–09 has four equal grid intervals and centers each day in its own column.
  const peak = Math.max(...days.flatMap((day) => visible.map((key) => day[key])))
  const maximum = Math.max(4, 4 * Math.ceil(peak / 4))
  const step = 100 / days.length
  const x = (index: number) => (index + 0.5) * step
  const y = (value: number) => 100 * (1 - value / maximum)
  const barWidth = (step * 0.72) / visible.length
  const last = days.length - 1
  const reading = days[Math.min(last, cursor)]
  const end = days[last]

  if (!reading || !end) return null

  const text = date.format(new Date(reading.date))
  const values = visible.map((key) => `${labels[key].label} ${reading[key].toLocaleString(locale)}`).join(', ')

  function inspectDay(event: React.PointerEvent<HTMLInputElement>) {
    if (!event.isPrimary) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width <= 0) return

    const offset = event.clientX - rect.left
    const dayIndex = Math.floor((offset * days.length) / rect.width)
    setCursor(Math.min(last, Math.max(0, dayIndex)))
    setInspecting(true)
  }

  return (
    <>
      <div className='pointer-events-none absolute inset-0' aria-hidden='true'>
        {createRange(5).map((tick) => (
          <span
            key={tick}
            className='absolute left-[-2.2%] -translate-x-full -translate-y-1/2 max-[701px]:left-[-3%]'
            style={{ top: `${tick * 25}%` }}
          >
            {((maximum * (4 - tick)) / 4).toLocaleString(locale)}
          </span>
        ))}
      </div>
      <div aria-hidden='true' className='pointer-events-none absolute inset-x-0 top-full'>
        {createRange(7).map((tick) => {
          const index = Math.round((last * tick) / 6)
          const day = days[index]
          return (
            day && (
              <span
                key={tick}
                className='absolute top-[1.1cqw] -translate-x-1/2 whitespace-nowrap max-[701px]:top-[2.1cqw] max-[701px]:first:translate-x-[-33%] max-[701px]:last:translate-x-[-65%] max-[701px]:even:hidden'
                style={{ left: `${x(index)}%` }}
              >
                {date.format(new Date(day.date))}
              </span>
            )
          )
        })}
      </div>

      <div className='absolute inset-0 bg-[linear-gradient(#ffffff27_1px,transparent_1px),radial-gradient(#ffffff25_.7px,transparent_.98px)] bg-size-[100%_25%,.94cqw_.94cqw] bg-position-[0_0,50%_0] shadow-[0_1px_#ffffff27] has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring max-[701px]:bg-size-[100%_25%,2cqw_2cqw]'>
        <div data-monitor-trace='' className='absolute inset-0' aria-hidden='true'>
          <svg viewBox='0 0 100 100' preserveAspectRatio='none' className='size-full overflow-visible'>
            <defs>
              <linearGradient id={gradientId} x2='0' y2='1'>
                <stop stopColor='#ff5f1d' stopOpacity='.32' />
                <stop offset='1' stopColor='#ff5f1d' stopOpacity='.01' />
              </linearGradient>
            </defs>
            {visible.map((key, column) => {
              const color = labels[key].color
              if (mode === 'bar') {
                return (
                  <g key={key} fill={color}>
                    {days.map((day, index) => (
                      <rect
                        key={day.date}
                        x={x(index) - step * 0.36 + column * barWidth}
                        y={y(day[key])}
                        width={barWidth * 0.91}
                        height={100 - y(day[key])}
                      />
                    ))}
                  </g>
                )
              }

              const path = days.map((day, index) => `${index ? 'L' : 'M'}${x(index)} ${y(day[key])}`).join('')
              return (
                <g key={key}>
                  {key === 'comments' && <path d={`${path}V100 H${x(0)}Z`} fill={`url(#${gradientId})`} />}
                  <path
                    d={path}
                    vectorEffect='non-scaling-stroke'
                    stroke={color}
                    strokeWidth={key === 'comments' ? 2.5 : 1.8}
                    strokeLinejoin='round'
                    fill='none'
                  />
                </g>
              )
            })}
          </svg>
          {mode === 'line' &&
            visible.map((key) => (
              <b
                key={key}
                className='absolute aspect-square w-[.78cqw] -translate-1/2 rounded-full shadow-[0_0_0_3px_#ffffff17] first-of-type:shadow-[0_0_0_4px_#ff642837,0_0_12px_#ff642850] max-[701px]:w-[1.65cqw]'
                style={{ left: `${x(last)}%`, top: `${y(end[key])}%`, background: labels[key].color }}
              />
            ))}
        </div>
        {inspecting && (
          <>
            <div className='absolute inset-y-0 w-px bg-[#ffffff80]' style={{ left: `${x(cursor)}%` }}>
              {visible.map((key) => (
                <b
                  key={key}
                  className='absolute aspect-square w-[.78cqw] -translate-1/2 rounded-full shadow-[0_0_0_3px_#ffffff17] max-[701px]:w-[1.65cqw]'
                  style={{ top: `${y(reading[key])}%`, background: labels[key].color }}
                />
              ))}
            </div>
            <div
              aria-hidden='true'
              className='absolute top-[5%] rounded-lg border border-[#ffffff35] bg-[#262626f7] px-3 py-2.25 leading-[1.6] whitespace-nowrap text-white shadow-[0_4px_15px_#0006] max-[701px]:px-1.75 max-[701px]:py-1'
              style={{
                left: `${x(cursor)}%`,
                transform: x(cursor) > 50 ? 'translateX(calc(-100% - 9px))' : 'translateX(9px)',
              }}
            >
              {text}
              {visible.map((key) => (
                <span key={key} className='flex justify-between gap-2.5'>
                  {labels[key].label}
                  <b>{reading[key].toLocaleString(locale)}</b>
                </span>
              ))}
            </div>
          </>
        )}

        <input
          type='range'
          min={1}
          max={days.length}
          value={cursor + 1}
          aria-label={props.daily}
          className='absolute inset-0 size-full cursor-crosshair touch-pan-y opacity-0'
          aria-valuetext={`${text}, ${values}`}
          onFocus={() => {
            setInspecting(true)
          }}
          onBlur={() => {
            setInspecting(false)
          }}
          onPointerMove={inspectDay}
          onPointerDown={(event) => {
            if (event.button !== 0 || !event.isPrimary) return
            event.preventDefault()
            event.currentTarget.focus({ preventScroll: true })
            inspectDay(event)
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse') setInspecting(false)
          }}
          onKeyDown={(event) => {
            setInspecting(event.key !== 'Escape')
          }}
          onChange={(event) => {
            setInspecting(true)
            setCursor(event.currentTarget.valueAsNumber - 1)
          }}
        />
      </div>
    </>
  )
}
