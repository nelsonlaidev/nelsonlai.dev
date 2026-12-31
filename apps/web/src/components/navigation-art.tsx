import type { HEADER_LINKS } from '@/lib/navigation'

import { devices } from '@nelsonlaidev/devices'
import { slideCounter } from '@nelsonlaidev/devices/nl05/slide-counter'
import { projectionMatrix } from '@nelsonlaidev/devices/projection'
import instrument from '@nelsonlaidev/devices/projections/nl01.json'
import album from '@nelsonlaidev/devices/projections/nl05.json'
import { cn } from '@nelsonlaidev/ui/cn'
import { createRange } from '@nelsonlaidev/utils'
import { useEffect, useState } from 'react'

import { ProjectArt, projectCover } from '@/features/projects/project-art'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export type NavigationArtName = (typeof HEADER_LINKS)[number]['art']

const directory = '/images/navigation/'
const { screen } = instrument.controls
const clockTransform = `matrix(${[...screen.matrix, ...(screen.corners[0] ?? [])].join(' ')})`
const [cover] = devices.nl05.slides
const gateTransform = `matrix(${projectionMatrix(album.gate, cover.size).join(' ')})`
const counterTransform = `matrix(${projectionMatrix(album.counter, [252, 60]).join(' ')})`

export function NavigationArt(props: { art: NavigationArtName; dark: boolean; thumbnail?: boolean }) {
  const { art, dark, thumbnail } = props
  const loading = thumbnail ? 'eager' : 'lazy'
  const [time, setTime] = useState('--:--')

  useEffect(() => {
    if (art !== 'nl01') return

    let twelve = false
    try {
      twelve = localStorage.getItem('nl.clock') === '12'
    } catch {
      // Use the default 24-hour display when storage is unavailable.
    }

    const createFormatter = () =>
      new Intl.DateTimeFormat(getLocale(), {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Hong_Kong',
        hourCycle: twelve ? 'h12' : 'h23',
      })

    let formatter = createFormatter()

    function syncClock(event: StorageEvent) {
      if (event.key !== null && event.key !== 'nl.clock') return

      twelve = event.newValue === '12'
      formatter = createFormatter()
      clearTimeout(timer)
      update()
    }

    function update() {
      const now = Date.now()
      const digits = formatter.formatToParts(now).filter(({ type }) => type === 'hour' || type === 'minute')
      setTime(digits.map(({ value }) => value).join(':'))
      timer = setTimeout(update, 60_000 - (now % 60_000))
    }

    let timer = setTimeout(update, 0)
    globalThis.addEventListener('storage', syncClock)

    return () => {
      globalThis.removeEventListener('storage', syncClock)
      clearTimeout(timer)
    }
  }, [art])

  if (art === 'projects') {
    if (thumbnail && projectCover.model === 'scoutly-clear') {
      return (
        <span aria-hidden='true' className='relative block w-[89%] drop-shadow-[1px_11px_8px_#12131635]'>
          <img loading={loading} src={`${directory}thumb-${projectCover.model}.webp`} className='w-full' alt='' />
          <img loading={loading} src={`${directory}scoutly.svg`} className='absolute inset-0 w-full' alt='' />
        </span>
      )
    }

    return (
      <ProjectArt project={projectCover} loading={loading} className='w-[89%] drop-shadow-[1px_11px_8px_#12131635]' />
    )
  }

  const device = devices[art]
  const viewBox = `0 0 ${device.size.join(' ')}`
  let src: string = thumbnail ? device.thumbnail : device.src
  if (dark && 'dark' in device) src = thumbnail ? device.darkThumbnail : device.dark
  let overlay: string | undefined
  if ('lever' in device) overlay = thumbnail ? device.leverThumbnail : device.lever
  if ('switch' in device) overlay = thumbnail ? device.switchThumbnail : device.switch

  return (
    <span
      className={cn(
        'relative block w-[81%] drop-shadow-[1px_11px_8px_#12131635]',
        'data-[art=nl03]:w-[95%] data-[art=nl04]:w-[95%]',
        'data-[art=nl05]:w-[72%] data-[art=nl06]:w-[95%]',
        '*:size-full [&>:not(:first-child)]:absolute [&>:not(:first-child)]:inset-0',
      )}
      style={{ aspectRatio: device.size.join(' / ') }}
      data-art={art}
      aria-hidden='true'
    >
      <img loading={loading} src={src} alt='' />
      {art === 'nl01' && (
        <svg viewBox={viewBox} className='font-mono'>
          <g transform={clockTransform} fill='#ff773d'>
            <text x='58' y='120' fontSize='54'>
              {m.common_hong_kong()}
            </text>
            <text x='45' y='333' fontSize='222' letterSpacing='-13'>
              {time}
            </text>
            {createRange(41).map((index) => (
              <rect key={56 + 17.5 * index} x={56 + 17.5 * index} y='393' width='5' height={index % 5 ? 21 : 46} />
            ))}
          </g>
        </svg>
      )}
      {art === 'nl05' && (
        <svg viewBox={viewBox} className='font-mono'>
          <image
            href={thumbnail ? cover.thumbnail : cover.src}
            width={cover.size[0]}
            height={cover.size[1]}
            transform={gateTransform}
          />
          <text transform={counterTransform} fill='#ff743c' x='31' y='48' fontSize='44'>
            {slideCounter(0)}
          </text>
        </svg>
      )}
      {(art === 'nl02' || art === 'nl03' || art === 'nl04') && (
        <svg viewBox={viewBox} className='stroke-none' strokeWidth={1.7} strokeLinecap='round' strokeLinejoin='round'>
          <use href={`${directory + art}.svg#display`} />
        </svg>
      )}
      {overlay && <img loading={loading} src={overlay} alt='' />}
    </span>
  )
}
