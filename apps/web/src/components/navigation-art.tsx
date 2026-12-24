import type { HEADER_LINKS } from '@/lib/navigation'

import { css } from '@detent/ui/css'
import { useEffect, useState } from 'react'

import { ProjectArt, projectCover } from '@/features/projects/project-art'
import { instruments } from '@/lib/devices'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'
import instrument from '@/routes/_main/-components/home/nl01.json'

export type NavigationArtName = (typeof HEADER_LINKS)[number]['art']

const directory = '/images/navigation/'
const { screen } = instrument.controls
const clockTransform = `matrix(${[...screen.matrix, ...(screen.corners[0] ?? [])].join(' ')})`

export function NavigationArt(props: { art: NavigationArtName; dark: boolean; thumbnail?: boolean }) {
  const { art, dark, thumbnail } = props
  const prefix = thumbnail ? `${directory}thumb-` : '/images/devices/'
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
        <span
          aria-hidden='true'
          className={css({
            display: 'block',
            position: 'relative',
            width: '[89%]',
            filter: '[drop-shadow(1px 11px 8px #12131635)]',
          })}
        >
          <img
            loading={loading}
            src={`${prefix}${projectCover.model}.webp`}
            className={css({ width: 'full' })}
            alt=''
          />
          <img
            loading={loading}
            src={`${directory}scoutly.svg`}
            className={css({ inset: '0', position: 'absolute', width: 'full' })}
            alt=''
          />
        </span>
      )
    }

    return (
      <ProjectArt
        project={projectCover}
        loading={loading}
        className={css({ width: '[89%]', filter: '[drop-shadow(1px 11px 8px #12131635)]' })}
      />
    )
  }

  const device = instruments[art]
  const src = dark && 'dark' in device ? device.dark : device.src

  return (
    <span
      className={css({
        display: 'block',
        position: 'relative',
        filter: '[drop-shadow(1px 11px 8px #12131635)]',
        _lowSpecificity: {
          width: '[81%]',
          '&[data-art=nl03], &[data-art=nl04], &[data-art=nl06]': { width: '[95%]' },
          '&[data-art=nl05]': { width: '[72%]' },
        },
        '& > *': { boxSize: 'full' },
        '& > :not(:first-child)': { inset: '0', position: 'absolute' },
      })}
      style={{ aspectRatio: device.ratio }}
      data-art={art}
      aria-hidden='true'
    >
      <img loading={loading} src={src.replace('/images/devices/', prefix)} alt='' />
      {art === 'nl01' && (
        <svg viewBox={`0 0 ${instrument.size.join(' ')}`} className={css({ fontFamily: 'mono' })}>
          <g transform={clockTransform} fill='#ff773d'>
            <text x='58' y='120' fontSize='54'>
              {m.common_hong_kong()}
            </text>
            <text x='45' y='333' fontSize='222' letterSpacing='-13'>
              {time}
            </text>
            {Array.from({ length: 41 }, (_, index) => (
              <rect key={56 + 17.5 * index} x={56 + 17.5 * index} y='393' width='5' height={index % 5 ? 21 : 46} />
            ))}
          </g>
        </svg>
      )}
      {art === 'nl05' && (
        <svg viewBox='0 0 1760 1530' className={css({ fontFamily: 'mono' })}>
          <image
            href={`${prefix}slide-desk.webp`}
            width='900'
            height='900'
            transform='matrix(.943517 .146806 -.115849 .899681 350.229 221.571)'
          />
          <text
            transform='matrix(1.043337 .162337 -.129067 1.00225 1322.561 537.416)'
            fill='#ff743c'
            x='31'
            y='48'
            fontSize='44'
          >
            01 / 04
          </text>
        </svg>
      )}
      {(art === 'nl02' || art === 'nl03' || art === 'nl04') && (
        <svg
          viewBox={{ nl02: '0 0 1456 1060', nl03: '0 0 1560 936', nl04: '0 0 2360 918' }[art]}
          className={css({ stroke: 'none' })}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        >
          <use href={`${directory + art}.svg#display`} />
        </svg>
      )}
      {art === 'nl05' && <img loading={loading} src={`${prefix}nl05-lever.webp`} alt='' />}
      {art === 'nl02' && <img loading={loading} src={`${prefix}nl02-switch.webp`} alt='' />}
    </span>
  )
}
