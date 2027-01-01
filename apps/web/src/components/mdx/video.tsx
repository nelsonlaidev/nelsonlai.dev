import type { VideoCoverDetails } from './video-cover'

import { cn } from '@nelsonlaidev/ui/cn'
import { CatchBoundary, useHydrated } from '@tanstack/react-router'
import { lazy, Suspense, useId } from 'react'

import { mediaFigure } from './figure-styles'

const VideoPlayer = lazy(async () => import('./video-player'))

// Cover durations in seconds, shown before the browser loads video metadata.
const videoDurations = new Map([
  ['/videos/blog/blender-to-react/layers.mp4', 16],
  ['/videos/blog/how-to-build-a-blog-with-nextjs-and-mdx/demo.mp4', 8],
])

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
  const media = { src, width: 1920, height: 1080, 'aria-label': caption, playsInline: true, preload: 'none', ...rest }

  let cover: VideoCoverDetails | undefined
  if (artwork) cover = { title: caption, shortTitle, name: filename, artwork }
  else if (title && number !== undefined) cover = { title, shortTitle, name: filename, number }

  // Native playback keeps captions, autoplay and explicit browser controls intact.
  const canEnhance = hydrated && !native && controls && !media.children && !media.autoPlay

  // Authors can provide caption tracks as children or a text description for silent recordings.
  // oxlint-disable-next-line jsx-a11y/media-has-caption
  const fallback = <video {...media} controls={controls} />

  return (
    <fieldset
      id={id}
      data-video=''
      className={cn(
        mediaFigure,
        '@container relative isolate block min-w-0 scroll-mt-[4.7rem] bg-[#151517] font-sans leading-none text-white',
        '[--vp-accent:#ff5b21] has-data-video-expanded:aspect-(--vp-ratio)',
        'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_#15151a25]',
        '[&_video]:m-0 [&_video]:block [&_video]:h-auto [&_video]:w-full [&_video]:rounded-none [&_video]:border-0 [&_video]:object-contain',
        '[&_button]:m-0 [&_button]:cursor-pointer [&_button]:touch-manipulation [&_button]:appearance-none [&_button]:border-0 [&_button]:p-0 [&_button]:[-webkit-tap-highlight-color:transparent] [&_button]:[font:inherit]',
        '[&_svg]:block [&_svg]:stroke-current [&_svg]:stroke-[1.9] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]',
      )}
      style={{ '--vp-ratio': `${media.width} / ${media.height}` }}
      aria-label={caption}
      aria-describedby={description ? descriptionId : undefined}
    >
      {canEnhance && cover ? (
        <CatchBoundary getResetKey={() => src} errorComponent={() => fallback}>
          <Suspense fallback={fallback}>
            <VideoPlayer
              key={src}
              media={media}
              cover={cover}
              duration={duration ?? videoDurations.get(path)}
              silent={silent}
            />
          </Suspense>
        </CatchBoundary>
      ) : (
        fallback
      )}
      {description && (
        <span id={descriptionId} className='sr-only'>
          {description}
        </span>
      )}
    </fieldset>
  )
}
