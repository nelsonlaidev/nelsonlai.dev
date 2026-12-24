import { css, cx } from '@detent/ui/css'
import { CatchBoundary, useHydrated } from '@tanstack/react-router'
import { lazy, Suspense, useId } from 'react'
import videoDurations from 'virtual:video-durations'

import { mediaFigure } from './figure-styles'

const VideoPlayer = lazy(async () => import('./video-player'))

type VideoProps = React.ComponentProps<'video'> & {
  src: string
  name?: string
  shortTitle?: string
  number?: number | string
  artwork?: string
  description?: string
  duration?: number
  silent?: boolean
  native?: boolean
}

export function Video(props: VideoProps) {
  const {
    src,
    id,
    name,
    title,
    shortTitle,
    artwork,
    number,
    description,
    duration,
    silent = false,
    native,
    controls = true,
    ...rest
  } = props

  const hydrated = useHydrated()
  const descriptionId = useId()
  const path = src.split(/[?#]/)[0] ?? src
  const filename = name ?? path.split('/').at(-1) ?? 'Video'
  const caption = title ?? filename
  const hasCover = !!artwork || (!!title && number !== undefined)
  const media = { src, width: 1920, height: 1080, 'aria-label': caption, playsInline: true, preload: 'none', ...rest }

  // Native playback keeps captions, autoplay and explicit browser controls intact.
  const enhanced = hydrated && !native && controls && !media.children && !media.autoPlay && hasCover

  // Authors can provide caption tracks as children or a text description for silent recordings.
  // oxlint-disable-next-line jsx-a11y/media-has-caption
  const fallback = <video {...media} controls={controls} />

  return (
    <fieldset
      id={id}
      data-video=''
      className={cx(
        mediaFigure,
        css({
          containerType: 'inline-size',
          display: 'block',
          position: 'relative',
          minWidth: '0',
          color: 'white',
          fontFamily: 'sans',
          lineHeight: 'none',
          backgroundColor: 'video.background',
          scrollMarginTop: '[4.7rem]',
          isolation: 'isolate',
          '--vp-accent': '#ff5b21',
          '&:has([data-video-expanded])': { aspectRatio: 'var(--vp-ratio)' },
          _after: {
            inset: '0',
            position: 'absolute',
            borderRadius: 'inherit',
            boxShadow: '[inset 0 0 0 1px #15151a25]',
            content: '""',
            pointerEvents: 'none',
          },
          '& button': {
            cursor: 'pointer',
            appearance: 'none',
            borderWidth: '0px',
            margin: '0',
            padding: '0',
            touchAction: 'manipulation',
            WebkitTapHighlightColor: 'transparent',
            font: 'inherit',
          },
          '& svg': {
            display: 'block',
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            strokeWidth: '1.9',
            stroke: 'currentColor',
          },
          '& video': {
            display: 'block',
            objectFit: 'contain',
            borderRadius: 'none',
            borderWidth: '0px',
            width: 'full',
            height: 'auto',
            margin: '0',
          },
        }),
      )}
      style={{ '--vp-ratio': `${media.width} / ${media.height}` }}
      aria-label={caption}
      aria-describedby={description ? descriptionId : undefined}
    >
      {enhanced ? (
        <CatchBoundary getResetKey={() => src} errorComponent={() => fallback}>
          <Suspense fallback={fallback}>
            <VideoPlayer
              key={src}
              media={media}
              title={caption}
              shortTitle={shortTitle}
              name={filename}
              number={number}
              artwork={artwork}
              duration={duration ?? videoDurations.get(path)}
              silent={silent}
            />
          </Suspense>
        </CatchBoundary>
      ) : (
        fallback
      )}
      {description && (
        <span id={descriptionId} className={css({ srOnly: true })}>
          {description}
        </span>
      )}
    </fieldset>
  )
}
