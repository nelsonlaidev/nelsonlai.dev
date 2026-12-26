import { css, cx } from '@detent/ui/css'
import { PlayButton, useMedia } from '@videojs/react'
import { usePlayer } from '@videojs/react/video'
import { RotateCcwIcon } from 'lucide-react'
import { useCallback } from 'react'

import { m } from '@/paraglide/messages'

const tapeClassName = css({
  position: 'absolute',
  right: '[1.7%]',
  top: '[50%]',
  transform: 'translateY(-50%)',
  maxWidth: '[none]',
  width: '[57.5%]',
  height: 'auto',
  margin: '0',
  transition: '[transform 320ms cubic-bezier(.16, .72, .36,1)]',
  filter: '[drop-shadow(0 2.2cqw 1.5cqw #15151933) drop-shadow(0 .32cqw .25cqw #16151a21)]',
  _motionReduce: { transition: '[none]' },
  _pointerFine: {
    '@media (hover: hover)': { ':where(.video-cover):hover &': { transform: 'translateY(-52%) rotate(-2deg)' } },
  },
})

export type VideoCoverProps = {
  title: string
  shortTitle?: string
  name: string
  duration?: string
} & ({ artwork: string; number?: never } | { artwork?: never; number: number | string })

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
      className={cx(
        'video-cover',
        css({
          inset: '0',
          position: 'absolute',
          boxSize: 'full',
          color: 'videoCover.ink',
          textAlign: 'left',
          background:
            '[radial-gradient(ellipse at 72% 20%, {colors.videoCover.highlight} 5%, transparent 60%), linear-gradient(135deg, {colors.videoCover.paper}, {colors.videoCover.shade})]',
          overflow: 'hidden',
          '& svg': { fill: 'none' },
          _before: {
            inset: '0',
            position: 'absolute',
            background: '[radial-gradient({colors.videoCover.grid} .8px, transparent 1px) center/2.45cqw 2.45cqw]',
            maskImage: '[linear-gradient(95deg, transparent 15%, black 68%)]',
            content: '""',
          },
          _focusVisible: {
            outlineOffset: '[-5px]',
            outlineWidth: '3px',
            borderRadius: 'inherit',
            outlineColor: 'videoCover.focus',
            outlineStyle: 'solid',
          },
        }),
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
        className={css({
          display: 'grid',
          position: 'absolute',
          left: '[7%]',
          top: '[50%]',
          transform: 'translateY(-50%)',
          gap: '[3.45cqw]',
          justifyItems: 'start',
          '@container (width < 455px)': { left: '[6.7%]', gap: '[3.15cqw]' },
        })}
        aria-hidden='true'
      >
        <span
          className={css({
            display: 'flex',
            gap: '[.52em]',
            alignItems: 'center',
            maxWidth: '[33.5cqw]',
            color: 'videoCover.label',
            fontFamily: 'mono',
            fontSize: '[max(12px, 2.14cqw)]',
            fontWeight: 'emphasis',
            letterSpacing: '[-.035em]',
            lineHeight: '[1.2]',
          })}
        >
          <svg viewBox='0 0 24 24' className={css({ flexShrink: '0', boxSize: '[1.18em]' })}>
            <rect x='3' y='4' width='18' height='16' rx='2' />
            <path d='M7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4' />
          </svg>
          <span className={css({ marginRight: '-0.5', paddingRight: '0.5', truncate: true })}>{name}</span>
        </span>
        <span
          className={css({
            maxWidth: '[33.5cqw]',
            fontSize: '[8.35cqw]',
            fontWeight: '[615]',
            letterSpacing: '[-.066em]',
            lineHeight: '[.98]',
            overflowWrap: 'normal',
          })}
          ref={fitHeading}
          key={title}
        >
          {first}
          {rest.length > 0 && (
            <>
              <br />
              <b className={css({ color: 'videoCover.accent', fontWeight: '[510]', letterSpacing: '[-.13em]' })}>+</b>
              {` ${rest.join(' + ')}`}
            </>
          )}
        </span>
        <span
          className={css({
            display: 'flex',
            gap: '[2.1cqw]',
            alignItems: 'center',
            marginTop: '[.52cqw]',
            fontFamily: 'mono',
            fontSize: '[max(13px, 2.34cqw)]',
            fontWeight: 'emphasis',
            letterSpacing: 'heading',
            lineHeight: 'none',
            '@container (width < 455px)': { gap: '[3cqw]' },
          })}
        >
          <span
            className={css({
              display: 'grid',
              position: 'relative',
              borderRadius: '[max(5px, 1.25cqw)]',
              minWidth: '11',
              width: '[11cqw]',
              height: '[6.25cqw]',
              minHeight: '6.5',
              color: 'videoCover.buttonInk',
              backgroundImage: '[linear-gradient(#ff743e, #ff5516 86%)]',
              boxShadow:
                '[inset 0 1px 1px #ffb69b, 0 .45cqw 0 #bf3d0d, 0 .6cqw .8cqw #661e052e, 0 .22cqw 0 .47cqw #252529, 0 .28cqw 0 .69cqw #fff9]',
              transition: '[transform 120ms, box-shadow 120ms]',
              placeItems: 'center',
              '& > svg': { boxSize: '[max(16px, 3.5cqw)]' },
              ':where(.video-cover):active &': {
                transform: 'translateY(.39cqw)',
                boxShadow: '[inset 0 2px 2px #a53719, 0 -.13cqw 0 .47cqw #252529]',
              },
              _motionReduce: { transition: '[none]' },
            })}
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
        className={css({
          insetInline: '[3%]',
          insetBlock: '[4.7%]',
          position: 'absolute',
          pointerEvents: 'none',
          '--cross': 'linear-gradient(#16161a62 0 0)',
          '--marks':
            'var(--cross) no-repeat center .7cqw/100% 1px, var(--cross) no-repeat center top/1px 1.42cqw, var(--cross) no-repeat center calc(100% - .7cqw)/100% 1px, var(--cross) no-repeat center bottom/1px 1.42cqw',
          _before: {
            insetBlock: '0',
            position: 'absolute',
            width: '[1.42cqw]',
            background: 'var(--marks)',
            content: '""',
          },
          _after: {
            insetBlock: '0',
            position: 'absolute',
            right: '0',
            width: '[1.42cqw]',
            background: 'var(--marks)',
            content: '""',
          },
        })}
        aria-hidden='true'
      />
      {artwork ? (
        <img className={tapeClassName} src={artwork} alt='' draggable={false} />
      ) : (
        // The camera projection places both imprints on the same plane as the tape.
        <svg className={tapeClassName} aria-hidden='true' viewBox='0 0 880 733'>
          <image href='/video-tape-blank.webp' width='880' height='733' />
          <g
            className={css({
              stroke: 'none',
              fontFamily: 'print',
              fontWeight: 'bold',
              letterSpacing: 'normal',
              filter: '[blur(.5px)]',
              whiteSpace: 'pre',
            })}
          >
            <foreignObject
              transform='matrix(.936752 -.286761 .397627 .820559 353.903 424.161)'
              y='-12'
              width='207'
              height='24'
            >
              <span
                className={css({
                  display: 'block',
                  color: 'videoCover.caption',
                  fontSize: '[16.3px]',
                  letterSpacing: '[.55px]',
                  lineHeight: '[1.5rem]',
                  truncate: true,
                  whiteSpace: 'pre',
                })}
              >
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
