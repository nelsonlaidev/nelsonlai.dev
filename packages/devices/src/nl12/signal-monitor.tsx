import type { Service } from './readings'

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useState } from 'react'

import wide from '../projections/nl12.json'
import compact from '../projections/nl12-compact.json'
import enclosure from './nl12.webp'
import smallEnclosure from './nl12-compact.webp'
import { labels, ServiceState, utc } from './readings'

function plate(part: keyof typeof wide) {
  return {
    '--x': wide[part].left,
    '--y': wide[part].top,
    '--w': wide[part].width,
    '--h': wide[part].height,
    '--left': compact[part].left,
    '--top': compact[part].top,
    '--width': compact[part].width,
    '--height': compact[part].height,
  } as React.CSSProperties
}

function buildWaveform(checks: Service['checks']) {
  const step = 100 / Math.max(1, checks.length - 1)
  const ceiling = Math.max(1, ...checks.map((check) => check.ping ?? 0)) * 1.12
  const points = checks.map(({ status, ping }) => {
    if (status !== ServiceState.Operational || ping === null) return null

    return { ping, y: 98 - (ping / ceiling) * 96 }
  })

  let line = ''

  for (const [index, point] of points.entries()) {
    if (!point) continue

    // Start a new segment after each gap in the readings.
    const command = points[index - 1] ? 'L' : 'M'

    line += `${command}${index * step} ${point.y}`
  }

  return { line, points, step }
}

type DisplayProps = {
  service: Service
}

function Display(props: DisplayProps) {
  const { service } = props
  const { checks } = service

  const [cursor, setCursor] = useState<number>()

  const last = checks.length - 1
  const index = Math.min(cursor ?? last, last)
  const check = checks[index]

  const { line, points, step } = buildWaveform(checks)
  const point = points[index]
  const latency = point ? `, ${point.ping} ms` : ''

  return (
    <div
      className='absolute top-(--y) left-(--x) grid h-(--h) w-(--w) grid-cols-[39%_1fr] items-center gap-[2cqw] rounded-[1cqw] bg-[linear-gradient(125deg,#1111138a,#07070850)] p-[2.55cqw] text-[#fafafa] compact:top-(--top) compact:left-(--left) compact:h-(--height) compact:w-(--width) compact:grid-cols-1 compact:gap-[3cqw] compact:rounded-[2cqw] compact:px-[4cqw] compact:py-[3.8cqw]'
      style={plate('screen')}
    >
      <div
        className='text-[2cqw] leading-tight tracking-subheading wrap-anywhere compact:flex compact:items-center compact:justify-between compact:gap-[2cqw] compact:text-[4.6cqw]'
        aria-live='polite'
      >
        <div className='max-h-[5em] overflow-auto compact:max-h-[2.5em]'>{service.name}</div>
        <strong className='mt-[1.35cqw] block text-[5.1cqw] leading-[1.05] font-medium tracking-[-.045em] tabular-nums compact:mt-0 compact:text-[7cqw] compact:whitespace-nowrap'>
          {point?.ping ?? '—'}{' '}
          <small className='font-mono text-[1.8cqw] leading-[normal] font-normal tracking-heading text-[#ccc] compact:text-[3.25cqw]'>
            ms
          </small>
        </strong>
      </div>

      <div className='border-l border-[#fff2] pl-[2.4cqw] font-mono text-[1.38cqw] leading-[normal] tracking-heading text-[#dedede] compact:border-l-0 compact:pl-0 compact:text-[3.25cqw]'>
        <div className='flex justify-between gap-2'>
          <span>{cursor === undefined ? 'Response time' : labels[check?.status ?? ServiceState.Unknown]}</span>
          <span className='text-[#ff844a]'>{check ? utc(check.time) : 'No signal'}</span>
        </div>

        <div className='relative mt-[1.5cqw] h-[9cqw] border-b border-[#ffffff16] bg-grid bg-size-[10%_25%] focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-[#ff905c] compact:mt-[2cqw] compact:h-[18cqw]'>
          {line && (
            <svg className='size-full' viewBox='0 0 100 100' preserveAspectRatio='none' aria-hidden='true'>
              <path
                d={line}
                fill='none'
                stroke='#ff6b2b'
                strokeWidth='1.8'
                strokeLinejoin='round'
                vectorEffect='non-scaling-stroke'
              />
            </svg>
          )}
          {!line && <span className='absolute inset-0 grid place-items-center'>No response data</span>}

          {check && (
            <div className='absolute inset-y-0 w-px bg-[#ffffff50]' style={{ left: `${index * step}%` }}>
              {point && (
                <i
                  className='absolute size-[.85cqw] -translate-1/2 rounded-full bg-[#ff7236] shadow-[0_0_6px_#ff561c80] compact:size-[1.8cqw]'
                  style={{ top: `${point.y}%` }}
                />
              )}
            </div>
          )}

          {check && (
            <input
              type='range'
              min={0}
              max={last}
              value={index}
              aria-label={`Recent checks for ${service.name}`}
              aria-valuetext={`${utc(check.time)}, ${labels[check.status]}${latency}`}
              className='absolute inset-0 size-full cursor-crosshair touch-pan-y opacity-0'
              onChange={(event) => {
                setCursor(event.currentTarget.valueAsNumber)
              }}
              onPointerMove={(event) => {
                if (event.pointerType !== 'mouse') return

                const { left, width } = event.currentTarget.getBoundingClientRect()
                const position = (event.clientX - left) / width

                setCursor(Math.max(0, Math.round(position * last)))
              }}
              onPointerLeave={() => {
                setCursor(undefined)
              }}
              onBlur={() => {
                setCursor(undefined)
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}

type SignalMonitorProps = {
  service: Service
  services: Service[]
  onSelect: (id: number) => void
}

export function SignalMonitor(props: SignalMonitorProps) {
  const { service, services, onSelect } = props

  const index = services.indexOf(service)

  return (
    <section
      id='nl12'
      className='@container relative isolate mx-[-0.64%] mt-[clamp(1.65rem,3vw,3rem)] scroll-m-6 select-none compact:mt-4'
      aria-label='NL–12 Signal Monitor'
    >
      <picture>
        <source media='(max-width: 700px)' srcSet={smallEnclosure} width={1360} height={1152} />
        <img
          className='w-full filter-(--device-filter)'
          src={enclosure}
          alt=''
          width={2304}
          height={660}
          fetchPriority='high'
        />
      </picture>

      <Display key={service.id} service={service} />

      {(['previous', 'next'] as const).map((key) => {
        const previous = key === 'previous'
        const target = services[(index + (previous ? -1 : 1) + services.length) % services.length]

        return (
          <button
            key={key}
            type='button'
            className='absolute top-(--y) left-(--x) grid h-(--h) w-(--w) place-items-center rounded-[1.1cqw] text-[#181818] enabled:hover:bg-[#fff2] enabled:active:translate-y-px enabled:active:bg-[#18181812] enabled:active:inset-shadow-[0_2px_4px_#18181829] compact:top-(--top) compact:left-(--left) compact:h-(--height) compact:w-(--width) compact:rounded-[2cqw] [&_svg]:size-[3cqw] [&_svg]:stroke-[2.2] compact:[&_svg]:size-[7cqw]'
            style={plate(key)}
            aria-label={previous ? 'Previous service' : 'Next service'}
            disabled={services.length < 2}
            onClick={() => {
              if (target) onSelect(target.id)
            }}
          >
            {previous ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </button>
        )
      })}
    </section>
  )
}
