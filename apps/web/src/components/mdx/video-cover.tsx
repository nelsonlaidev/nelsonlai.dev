import { cn } from '@nelsonlaidev/ui/cn'
import { PlayButton, useMedia } from '@videojs/react'
import { usePlayer } from '@videojs/react/video'
import { RotateCcwIcon } from 'lucide-react'
import { useCallback } from 'react'

import { m } from '@/paraglide/messages'

const tapeClassName = cn(
  'absolute top-1/2 right-[1.7%] m-0 h-auto w-[57.5%] max-w-none transform-[translateY(-50%)]',
  'filter-[drop-shadow(0_2.2cqw_1.5cqw_#15151933)_drop-shadow(0_.32cqw_.25cqw_#16151a21)]',
  '[transition:transform_320ms_cubic-bezier(.16,.72,.36,1)] motion-reduce:[transition:none] pointer-fine:group-hover/cover:transform-[translateY(-52%)_rotate(-2deg)]',
)

export type VideoCoverDetails = {
  title: string
  shortTitle?: string
  name: string
} & ({ artwork: string; number?: never } | { artwork?: never; number: number | string })

type VideoCoverProps = VideoCoverDetails & { duration?: string }

export function VideoCover(props: VideoCoverProps) {
  const { title, shortTitle, name, number, artwork, duration } = props
  const media = useMedia()
  const failed = usePlayer((state) => !!state.error)
  const action = failed ? m.video_retry() : m.video_play()
  const fitHeading = useCallback((heading: HTMLSpanElement | null) => {
    const cover = heading?.closest('button')
    if (!heading || !cover) return

    // The type scales with the cover, so one measurement also fits after a resize.
    const maxHeight = cover.clientWidth * 0.235

    for (const size of [8.35, 7.25, 6.25, 5.25, 4.5, 4, 3.75]) {
      heading.style.fontSize = `${size}cqw`
      if (heading.scrollHeight <= maxHeight && heading.scrollWidth <= heading.clientWidth) return
    }

    heading.style.overflowWrap = 'anywhere'
  }, [])

  const [first, ...rest] = title.split(' + ')

  return (
    <PlayButton
      ref={(button) => {
        if (failed && document.activeElement === document.body) button?.focus({ preventScroll: true })
      }}
      className={cn(
        'group/cover absolute inset-0 size-full overflow-hidden text-left text-[#17171a] [&_svg]:fill-none',
        '[background:radial-gradient(ellipse_at_72%_20%,#f8f8f9_5%,transparent_60%),linear-gradient(135deg,#f6f6f7,#dededf)]',
        'before:absolute before:inset-0 before:mask-[linear-gradient(95deg,transparent_15%,black_68%)] before:[background:radial-gradient(#33333a40_.8px,transparent_1px)_center/2.45cqw_2.45cqw]',
        'focus-visible:rounded-[inherit] focus-visible:outline-3 focus-visible:-outline-offset-5 focus-visible:outline-[#c03800]',
      )}
      label={`${action} · ${title}`}
      title={`${action} · ${title}`}
      onClick={() => {
        if (!(media instanceof HTMLVideoElement)) return

        // WebKit can report an immediate end when playing a suspended preload="none" video.
        if (failed || media.readyState === HTMLMediaElement.HAVE_NOTHING) media.load()
      }}
    >
      <span
        className='absolute top-1/2 left-[7%] grid transform-[translateY(-50%)] justify-items-start gap-[3.45cqw] @max-[455px]:left-[6.7%] @max-[455px]:gap-[3.15cqw]'
        aria-hidden='true'
      >
        <span className='flex max-w-[33.5cqw] items-center gap-[.52em] font-mono text-[max(12px,2.14cqw)]/[1.2] font-emphasis tracking-[-.035em] text-[#505054]'>
          <svg viewBox='0 0 24 24' className='size-[1.18em] shrink-0'>
            <rect x='3' y='4' width='18' height='16' rx='2' />
            <path d='M7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4' />
          </svg>
          <span className='-mr-0.5 truncate pr-0.5'>{name}</span>
        </span>
        <span
          className='max-w-[33.5cqw] text-[8.35cqw]/[.98] font-[615] tracking-[-.066em] wrap-normal'
          ref={fitHeading}
          key={title}
        >
          {first}
          {rest.length > 0 && (
            <>
              <br />
              <b className='font-[510] tracking-[-.13em] text-[#ec4d14]'>+</b>
              {` ${rest.join(' + ')}`}
            </>
          )}
        </span>
        <span className='mt-[.52cqw] flex items-center gap-[2.1cqw] font-mono text-[max(13px,2.34cqw)]/none font-emphasis tracking-heading @max-[455px]:gap-[3cqw]'>
          <span
            className={cn(
              'relative grid h-[6.25cqw] min-h-6.5 w-[11cqw] min-w-11 place-items-center rounded-[max(5px,1.25cqw)] bg-[linear-gradient(#ff743e,#ff5516_86%)] text-[#201812] [&>svg]:size-[max(16px,3.5cqw)]',
              'shadow-[inset_0_1px_1px_#ffb69b,0_.45cqw_0_#bf3d0d,0_.6cqw_.8cqw_#661e052e,0_.22cqw_0_.47cqw_#252529,0_.28cqw_0_.69cqw_#fff9]',
              'group-active/cover:transform-[translateY(.39cqw)] group-active/cover:shadow-[inset_0_2px_2px_#a53719,0_-.13cqw_0_.47cqw_#252529]',
              '[transition:transform_120ms,box-shadow_120ms] motion-reduce:[transition:none]',
            )}
          >
            {failed ? (
              <RotateCcwIcon aria-hidden='true' />
            ) : (
              <svg viewBox='0 0 24 24'>
                <path d='M6.5 4 20 12 6.5 20Z' fill='currentColor' strokeWidth='1.4' />
              </svg>
            )}
          </span>
          <span>{failed ? action : duration}</span>
        </span>
      </span>
      <span
        className={cn(
          'pointer-events-none absolute inset-x-[3%] inset-y-[4.7%] [--cross:linear-gradient(#16161a62_0_0)]',
          'before:absolute before:inset-y-0 before:w-[1.42cqw] before:[background:var(--marks)]',
          'after:absolute after:inset-y-0 after:right-0 after:w-[1.42cqw] after:[background:var(--marks)]',
          '[--marks:var(--cross)_no-repeat_center_.7cqw/100%_1px,var(--cross)_no-repeat_center_top/1px_1.42cqw,var(--cross)_no-repeat_center_calc(100%-.7cqw)/100%_1px,var(--cross)_no-repeat_center_bottom/1px_1.42cqw]',
        )}
        aria-hidden='true'
      />
      {artwork ? (
        <img className={tapeClassName} src={artwork} alt='' draggable={false} />
      ) : (
        // The camera projection places both imprints on the same plane as the tape.
        <svg className={tapeClassName} aria-hidden='true' viewBox='0 0 880 733'>
          <image href='/video-tape-blank.webp' width='880' height='733' />
          <g className='stroke-none font-[Arial,sans-serif] font-bold tracking-normal whitespace-pre blur-[.5px]'>
            <foreignObject
              transform='matrix(.936752 -.286761 .397627 .820559 353.903 424.161)'
              y='-12'
              width='207'
              height='24'
            >
              <span className='block truncate text-[16.3px]/6 tracking-[.55px] whitespace-pre text-[#515153]'>
                {(shortTitle ?? title).replaceAll(' + ', '  +  ')}
              </span>
            </foreignObject>
            <text
              transform='matrix(.936752 -.286761 .397627 .820559 501.943 325.278)'
              x='9'
              y='5.5'
              fill='#efeeee'
              textAnchor='middle'
              fontSize='17.8'
              lengthAdjust='spacingAndGlyphs'
              textLength={String(number).length > 2 ? 29 : undefined}
            >
              {String(number).padStart(2, '0')}
            </text>
          </g>
        </svg>
      )}
    </PlayButton>
  )
}
