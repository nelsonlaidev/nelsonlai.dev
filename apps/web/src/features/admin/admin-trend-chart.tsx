import type { AdminTrendsOutput } from './types'

import { css, cx } from '@detent/ui/css'
import { useQuery } from '@tanstack/react-query'
import { useId, useMemo, useRef, useState } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { QueryErrorMessage } from '@/components/query-error-message'
import { devices } from '@/lib/devices'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import desktop from './nl09.json'
import compact from './nl09-compact.json'

const periods = [7, 30, 90] as const
const series = ['comments', 'messages'] as const
type Series = (typeof series)[number]

// These models use percentage bounds instead of the affine matrices on NL–01.
function monitorPart(part: keyof typeof desktop) {
  const [left, top, width, height] = desktop[part]
  const [mobileLeft, mobileTop, mobileWidth, mobileHeight] = compact[part]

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

const positioned = css({
  position: 'absolute',
  left: 'var(--x)',
  top: 'var(--y)',
  width: 'var(--w)',
  height: 'var(--h)',
  '@media (width < 701px)': { left: 'var(--mx)', top: 'var(--my)', width: 'var(--mw)', height: 'var(--mh)' },
})

export function AdminTrendChart() {
  const [range, setRange] = useState(1)
  const [mode, setMode] = useState<'line' | 'bar'>('line')
  const [solo, setSolo] = useState<Series | null>(null)
  const [drawn, setDrawn] = useState(false)
  const dragRef = useRef<{ x: number; y: number; start: number; moved: boolean } | null>(null)
  const days = periods[range] ?? 30
  const query = useQuery(
    orpc.admin.trends.queryOptions({
      input: { days, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone },
    }),
  )

  const labels = {
    comments: { label: m.admin_dashboard_stats_comments(), color: '#ff6428' },
    messages: { label: m.admin_dashboard_stats_messages(), color: '#ebebea' },
  }
  const period = m.admin_dashboard_trends_last_n_days({ days })

  return (
    <section
      aria-label={m.admin_dashboard_trends_title()}
      data-monitor-ready={drawn}
      onAnimationEnd={(event) => {
        if (event.animationName === 'monitor-draw') setDrawn(true)
      }}
      className={css({
        containerType: 'inline-size',
        position: 'relative',
        marginInline: '[-0.2%]',
        color: 'white',
        userSelect: 'none',
        isolation: 'isolate',
        _before: {
          zIndex: '[calc(10 * -1)]',
          inset: '[2.4% 1% 1.5%]',
          position: 'absolute',
          borderRadius: '[2cqw]',
          backgroundColor: 'neutral.charcoal',
          boxShadow: '[0 2px 6px #16151445, 0 9px 13px -5px #211b1444, 0 24px 34px -15px #1a17134a]',
          content: '""',
        },
        '@media (width < 701px)': { _before: { borderRadius: '[4.3cqw]', content: '""' } },
      })}
    >
      <picture className={css({ display: 'block', pointerEvents: 'none' })}>
        <source media='(max-width:700px)' srcSet={devices.nl09.compact} width='832' height='816' />
        <img
          src={devices.nl09.src}
          alt=''
          className={css({
            aspectRatio: '[1760/536]',
            width: 'full',
            '@media (width < 701px)': { aspectRatio: '[832/816]' },
          })}
          width='1760'
          height='536'
          fetchPriority='high'
        />
      </picture>

      <div
        style={monitorPart('screen')}
        className={cx(
          positioned,
          css({
            borderRadius: '[1.2cqw]',
            backgroundImage:
              '[radial-gradient(ellipse at 0 0, #262729, transparent 61%), linear-gradient(162deg, #101113, #0a0a0a 89%)]',
            boxShadow: '[inset 0 0 6px #000, 0 0 0 1px #0b0b0b]',
            overflow: 'hidden',
            _after: {
              inset: '0',
              position: 'absolute',
              backgroundImage: '[radial-gradient(#ffffff09 .6px, transparent .8px)]',
              backgroundSize: '3px 3px',
              content: '""',
              pointerEvents: 'none',
            },
            '@media (width < 701px)': { borderRadius: '[2.6cqw]' },
          }),
        )}
      >
        <div
          className={css({
            display: 'flex',
            gap: '[1.35cqw]',
            alignItems: 'center',
            paddingInline: '[2.55cqw]',
            paddingTop: '[1.9cqw]',
            '@media (width < 701px)': {
              gap: '[3cqw]',
              paddingInline: '[5cqw]',
              paddingTop: '[3.6cqw]',
              flexWrap: 'wrap',
            },
          })}
        >
          <h2
            className={css({
              fontSize: '[clamp(15px, 2.04cqw, 24px)]',
              fontWeight: '[535]',
              letterSpacing: 'subheading',
              lineHeight: '[1.2]',
              '@media (width < 701px)': { fontSize: '[clamp(14px, 4.2cqw, 19px)]' },
            })}
          >
            {m.admin_dashboard_trends_title()}
          </h2>
          <span
            className={css({
              borderColor: 'trendChart.border',
              borderLeftWidth: '1px',
              paddingLeft: '[1.3cqw]',
              color: 'trendChart.label',
              fontFamily: 'mono',
              fontSize: '[clamp(11px, 1.28cqw, 16px)]',
              lineHeight: 'normal',
              whiteSpace: 'nowrap',
              '@media (width < 701px)': { paddingLeft: '[3cqw]', fontSize: '[3.2cqw]' },
            })}
          >
            {period}
          </span>
          <div
            className={css({
              display: 'flex',
              gap: '[1.6cqw]',
              marginLeft: 'auto',
              '@media (width < 701px)': { position: 'absolute', left: '[5cqw]', top: '[19%]', gap: '[3cqw]' },
            })}
          >
            {series.map((key) => (
              <button
                type='button'
                key={key}
                aria-pressed={!solo || solo === key}
                className={css({
                  display: 'flex',
                  gap: '[.65cqw]',
                  alignItems: 'center',
                  borderRadius: 'control',
                  minHeight: '6',
                  fontSize: '[clamp(12px, 1.42cqw, 16px)]',
                  fontWeight: '[445]',
                  '&[aria-pressed=false]': { opacity: 0.62, textDecorationLine: 'line-through' },
                  '@media (width < 701px)': { gap: '[1.4cqw]', fontSize: '[clamp(11px, 3.35cqw, 15px)]' },
                })}
                onClick={() => {
                  setSolo(solo && solo !== key ? null : (series.find((value) => value !== key) ?? null))
                }}
              >
                <i
                  className={css(
                    {
                      borderRadius: 'full',
                      boxSize: '[.77cqw]',
                      '@media (width < 701px)': { boxSize: '[1.65cqw]' },
                    },
                    key === 'comments'
                      ? { backgroundColor: 'trendChart.comments', boxShadow: '[0 0 8px #ff64284a]' }
                      : { backgroundColor: 'neutral.pearl' },
                  )}
                />
                {labels[key].label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={css({
            display: 'grid',
            inset: '[27.5% 5.5% 17% 8.7%]',
            position: 'absolute',
            color: 'trendChart.axis',
            fontFamily: 'mono',
            fontSize: '[clamp(10px, 1.2cqw, 14px)]',
            lineHeight: 'normal',
            placeItems: 'center',
            '@media (width < 701px)': { inset: '[39% 10% 18% 12%]', fontSize: '[clamp(9px, 2.82cqw, 13px)]' },
          })}
        >
          {query.isPending && <LoadingStatus />}
          {query.isLoadingError && (
            <QueryErrorMessage query={query} message={m.error_failed_to_fetch_dashboard_data()} />
          )}
          {query.data?.length === 0 && m.admin_dashboard_trends_no_data()}
          {query.data && query.data.length > 0 && (
            <ActivityPlot
              key={String(days) + mode + (solo ?? '')}
              days={query.data}
              mode={mode}
              labels={labels}
              visible={series.filter((key) => !solo || solo === key)}
            />
          )}
        </div>
      </div>

      <button
        type='button'
        style={{ ...monitorPart('dial'), transform: `rotate(${String((range - 1) * 60)}deg)` }}
        aria-label={`${m.admin_range()} · ${period}`}
        title={m.admin_hint()}
        className={cx(
          positioned,
          css({
            cursor: 'grab',
            translate: 'none',
            borderRadius: 'full',
            touchAction: 'none',
            _active: { cursor: 'grabbing', transitionProperty: 'none' },
            _motionSafe: {
              transitionDuration: '[290ms]',
              transitionProperty: 'transform, translate, scale, rotate',
              transitionTimingFunction: '[cubic-bezier(.23, .81, .33, 1.21)]',
            },
          }),
        )}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return
          event.currentTarget.setPointerCapture(event.pointerId)
          dragRef.current = { x: event.clientX, y: event.clientY, start: range, moved: false }
        }}
        onPointerMove={(event) => {
          const start = dragRef.current
          if (!start || event.currentTarget.clientWidth <= 0) return

          const delta = event.clientX - start.x + start.y - event.clientY
          if (Math.abs(delta) > 5) start.moved = true
          if (start.moved)
            setRange(
              Math.max(0, Math.min(2, start.start + Math.round(delta / (event.currentTarget.clientWidth * 0.37)))),
            )
        }}
        onPointerCancel={() => {
          dragRef.current = null
        }}
        onPointerUp={() => {
          if (dragRef.current && !dragRef.current.moved) setRange((range + 1) % 3)
          dragRef.current = null
        }}
        onClick={(event) => {
          if (!event.detail && !dragRef.current) setRange((range + 1) % 3)
        }}
        onKeyDown={(event) => {
          const next = new Map([
            ['ArrowLeft', range - 1],
            ['ArrowDown', range - 1],
            ['ArrowRight', range + 1],
            ['ArrowUp', range + 1],
            ['Home', 0],
            ['End', 2],
          ]).get(event.key)
          if (next === undefined) return

          event.preventDefault()
          setRange(Math.min(2, Math.max(0, next)))
        }}
      >
        <i
          className={css({
            position: 'absolute',
            left: '[47.9%]',
            top: '[9%]',
            borderRadius: 'full',
            width: '[4.2%]',
            height: '[24%]',
            backgroundColor: 'trendChart.marker',
            boxShadow: '[0 0 0 1px #16161677, inset 0 1px 2px #fff5, 0 0 6px #ec43062b]',
          })}
        />
      </button>

      {(['line', 'bar'] as const).map((key) => (
        <button
          key={key}
          type='button'
          aria-pressed={mode === key}
          aria-label={key === 'line' ? m.admin_line() : m.admin_bar()}
          className={cx(
            positioned,
            css({
              translate: 'none',
              borderRadius: '[1cqw]',
              _hover: { backgroundColor: 'trendChart.hover' },
              _active: { backgroundColor: 'overlay.shadow', boxShadow: '[inset 0 4px 5px #0006]' },
              '@media (width < 701px)': {
                borderRadius: '[2.4cqw]',
                _pressed: { _before: { boxSize: '[1cqw]', content: '""' } },
              },
              _pressed: {
                _before: {
                  position: 'absolute',
                  right: '[11%]',
                  top: '[12%]',
                  borderRadius: 'full',
                  boxSize: '[.48cqw]',
                  boxShadow: '[0 0 3px #fff7, 0 0 0 1px #0002]',
                  content: '""',
                },
              },
            }),
            key === 'line'
              ? css({ _before: { backgroundColor: 'trendChart.indicator', content: '""' } })
              : css({ _before: { backgroundColor: 'white', content: '""' } }),
          )}
          style={monitorPart(key)}
          onClick={() => {
            setMode(key)
          }}
        />
      ))}
      <output className={css({ srOnly: true })}>
        {period}, {mode === 'line' ? m.admin_line() : m.admin_bar()}
      </output>
    </section>
  )
}

type ActivityPlotProps = {
  days: AdminTrendsOutput
  mode: 'bar' | 'line'
  visible: Series[]
  labels: Record<Series, { label: string; color: string }>
}

function ActivityPlot(props: ActivityPlotProps) {
  const { days, mode, visible, labels } = props
  const [cursor, setCursor] = useState(days.length - 1)
  const [inspecting, setInspecting] = useState(false)
  const locale = getLocale()
  const gradientId = useId()
  const date = useMemo(
    () => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', month: 'short', day: 'numeric' }),
    [locale],
  )

  // NL–09 has four equal grid intervals and centers each day in its own column.
  const maximum = Math.max(4, 4 * Math.ceil(Math.max(...days.flatMap((day) => visible.map((key) => day[key]))) / 4))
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

    setCursor(Math.min(last, Math.max(0, Math.floor(((event.clientX - rect.left) * days.length) / rect.width))))
    setInspecting(true)
  }

  return (
    <>
      <div className={css({ inset: '0', position: 'absolute', pointerEvents: 'none' })} aria-hidden='true'>
        {[0, 1, 2, 3, 4].map((tick) => (
          <span
            key={tick}
            className={css({
              position: 'absolute',
              left: '[-2.2%]',
              translate: '[-100% -50%]',
              '@media (width < 701px)': { left: '[-3%]' },
            })}
            style={{ top: `${tick * 25}%` }}
          >
            {((maximum * (4 - tick)) / 4).toLocaleString(locale)}
          </span>
        ))}
      </div>
      <div
        aria-hidden='true'
        className={css({ insetInline: '0', position: 'absolute', top: '[100%]', pointerEvents: 'none' })}
      >
        {[0, 1, 2, 3, 4, 5, 6].map((tick) => {
          const index = Math.round((last * tick) / 6)
          const day = days[index]
          return (
            day && (
              <span
                key={tick}
                className={css({
                  position: 'absolute',
                  top: '[1.1cqw]',
                  translate: '[-50% 0]',
                  whiteSpace: 'nowrap',
                  '@media (width < 701px)': {
                    top: '[2.1cqw]',
                    _first: { translate: '[-33% 0]' },
                    _last: { translate: '[-65% 0]' },
                    _even: { display: 'none' },
                  },
                })}
                style={{ left: `${x(index)}%` }}
              >
                {date.format(new Date(day.date))}
              </span>
            )
          )
        })}
      </div>

      <div
        className={css({
          inset: '0',
          position: 'absolute',
          backgroundPosition: '0 0, 50% 0',
          backgroundImage:
            '[linear-gradient(#ffffff27 1px, transparent 1px), radial-gradient(#ffffff25 .7px, transparent .98px)]',
          backgroundSize: '100% 25%, .94cqw .94cqw',
          boxShadow: '[0 1px #ffffff27]',
          '&:has(:focus-visible)': {
            outlineOffset: '[3px]',
            outlineWidth: '3px',
            outlineColor: 'var(--focus)',
            outlineStyle: 'solid',
          },
          '@media (width < 701px)': { backgroundSize: '100% 25%, 2cqw 2cqw' },
        })}
      >
        <div data-monitor-trace='' className={css({ inset: '0', position: 'absolute' })} aria-hidden='true'>
          <svg
            viewBox='0 0 100 100'
            preserveAspectRatio='none'
            className={css({ boxSize: 'full', overflow: 'visible' })}
          >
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
                className={css({
                  position: 'absolute',
                  translate: '[-50% -50%]',
                  aspectRatio: 'square',
                  borderRadius: 'full',
                  width: '[.78cqw]',
                  boxShadow: '[0 0 0 3px #ffffff17]',
                  _firstOfType: { boxShadow: '[0 0 0 4px #ff642837, 0 0 12px #ff642850]' },
                  '@media (width < 701px)': { width: '[1.65cqw]' },
                })}
                style={{ left: `${x(last)}%`, top: `${y(end[key])}%`, background: labels[key].color }}
              />
            ))}
        </div>
        {inspecting && (
          <>
            <div
              className={css({
                insetBlock: '0',
                position: 'absolute',
                width: 'px',
                backgroundColor: 'trendChart.cursor',
              })}
              style={{ left: `${x(cursor)}%` }}
            >
              {visible.map((key) => (
                <b
                  key={key}
                  className={css({
                    position: 'absolute',
                    translate: '[-50% -50%]',
                    aspectRatio: 'square',
                    borderRadius: 'full',
                    width: '[.78cqw]',
                    boxShadow: '[0 0 0 3px #ffffff17]',
                    '@media (width < 701px)': { width: '[1.65cqw]' },
                  })}
                  style={{ top: `${y(reading[key])}%`, background: labels[key].color }}
                />
              ))}
            </div>
            <div
              aria-hidden='true'
              className={css({
                position: 'absolute',
                top: '[5%]',
                borderColor: 'trendChart.tooltipBorder',
                borderRadius: 'lg',
                borderWidth: '1px',
                paddingInline: '3',
                paddingBlock: '2.25',
                color: 'white',
                lineHeight: '[1.6]',
                backgroundColor: 'trendChart.tooltip',
                boxShadow: '[0 4px 15px #0006]',
                whiteSpace: 'nowrap',
                '@media (width < 701px)': { paddingInline: '1.75', paddingBlock: '1' },
              })}
              style={{
                left: `${x(cursor)}%`,
                transform: x(cursor) > 50 ? 'translateX(calc(-100% - 9px))' : 'translateX(9px)',
              }}
            >
              {text}
              {visible.map((key) => (
                <span key={key} className={css({ display: 'flex', gap: '2.5', justifyContent: 'space-between' })}>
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
          aria-label={m.admin_daily()}
          className={css({
            cursor: 'crosshair',
            inset: '0',
            position: 'absolute',
            boxSize: 'full',
            opacity: 0,
            touchAction: 'pan-y',
          })}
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
