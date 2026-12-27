import type { VideoCoverProps } from './video-cover'

import { cn } from '@nelsonlaidev/ui/cn'
import { NativeSelect } from '@nelsonlaidev/ui/components/native-select'
import {
  BufferingIndicator,
  Container,
  Controls,
  Hotkey,
  MuteButton,
  PlayButton,
  Time,
  TimeSlider,
  useHotkey,
  usePlaybackRateOptions,
} from '@videojs/react'
import { usePlayer, Video, VideoPlayer } from '@videojs/react/video'
import { formatTime } from '@videojs/utils/time'
import { MaximizeIcon, MinimizeIcon, PauseIcon, PlayIcon, RotateCcwIcon, Volume2Icon, VolumeXIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { m } from '@/paraglide/messages'

import { VideoCover } from './video-cover'

const focusClassName =
  '[&:is(:focus-visible,:has(:focus-visible))]:outline-2 [&:is(:focus-visible,:has(:focus-visible))]:-outline-offset-3 [&:is(:focus-visible,:has(:focus-visible))]:outline-[#ff8c58]'

const controlClassName = cn(
  'relative grid h-11 min-w-11 place-items-center rounded-lg text-white pointer-fine:hover:bg-[#ffffff20] [&>svg]:size-[1.28rem]',
  focusClassName,
)

const noticeClassName = cn(
  'pointer-events-none absolute bottom-[18%] left-1/2 transform-[translateX(-50%)] rounded-[6px] bg-[#19191ce3] px-4 py-[.63rem] text-detail whitespace-nowrap text-white',
  '@max-[455px]:bottom-[4%] @max-[455px]:text-[.8rem]',
)

type PlayerProps = Omit<VideoCoverProps, 'duration' | 'artwork' | 'number'> &
  Pick<VideoCoverProps, 'artwork' | 'number'> & {
    media: React.ComponentProps<'video'>
    duration?: number
    silent: boolean
  }

export default function Player(props: PlayerProps) {
  return (
    <VideoPlayer defaultPlaybackRates={[0.5, 0.75, 1, 1.25, 1.5, 2]} idleDelay={1800}>
      <VideoSkin {...props} />
    </VideoPlayer>
  )
}

function VideoSkin(props: PlayerProps) {
  const { media, silent, duration, artwork, number, ...cover } = props
  const { started, paused, ended, muted, error, isFullscreen, fullscreenAvailability, total } = usePlayer((state) => ({
    started: state.started,
    paused: state.paused,
    ended: state.ended,
    muted: state.muted,
    error: state.error,
    isFullscreen: state.isFullscreen,
    fullscreenAvailability: state.fullscreenAvailability,
    total: state.duration,
  }))
  const player = usePlayer()
  const speed = usePlaybackRateOptions()
  const transportRef = useRef<HTMLButtonElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const fullscreenButtonRef = useRef<HTMLButtonElement>(null)
  const [expanded, setExpanded] = useState(false)

  const active = (started || !paused) && !error
  const full = isFullscreen || expanded
  const action = paused ? m.video_play() : m.video_pause()
  const playback = ended ? m.video_replay() : action
  const TransportIcon = paused ? PlayIcon : PauseIcon
  const sound = muted ? m.video_unmute() : m.video_mute()
  const fullscreen = full ? m.video_exit() : m.video_enter()
  const seconds = Number.isFinite(total) && total > 0 ? total : duration
  const end = seconds ? formatTime(Math.ceil(seconds)) : undefined

  useEffect(() => {
    if (active) transportRef.current?.focus({ preventScroll: true })
  }, [active])

  // A browser can deny fullscreen even when it advertises support.
  async function toggleFullscreen() {
    if (isFullscreen) return player.exitFullscreen()
    if (expanded) {
      setExpanded(false)
      return
    }

    if (fullscreenAvailability === 'available') {
      try {
        await player.requestFullscreen()
        return
      } catch {
        // Keep the player in the current window if the embedding page blocks fullscreen.
      }
    }

    setExpanded(true)
  }

  useHotkey({ keys: 'f', action: 'toggleFullscreen', onActivate: toggleFullscreen, disabled: !active })

  useEffect(() => {
    if (!expanded) return
    const container = containerRef.current
    if (!container) return

    try {
      if (typeof container.showPopover === 'function') container.showPopover()
      else container.removeAttribute('popover')
    } catch {
      // Preserve the fixed-position fallback if top-layer entry is unavailable.
      container.removeAttribute('popover')
    }

    fullscreenButtonRef.current?.focus({ preventScroll: true })
  }, [expanded])

  return (
    <Container
      ref={containerRef}
      aria-label={cover.title}
      tabIndex={-1}
      popover={expanded ? 'auto' : undefined}
      onToggle={(event) => {
        if (event.newState === 'closed') setExpanded(false)
      }}
      data-video-expanded={expanded ? '' : undefined}
      className={cn(
        '[&:fullscreen]:m-0 [&:fullscreen]:size-full [&:fullscreen]:rounded-none [&:fullscreen]:bg-black [&:fullscreen]:[&_video]:h-full',
        expanded &&
          'fixed inset-0 z-9999 m-0 size-full max-h-none max-w-none rounded-none border-0 bg-black p-0 [&_video]:h-full',
      )}
    >
      <Video
        {...media}
        fallback={null}
        onError={(event) => {
          // A failed load can leave paused false, making the retry button toggle playback off.
          event.currentTarget.pause()
          media.onError?.(event)
        }}
      />
      {active ? (
        <>
          <Hotkey keys='k' action='togglePaused' />
          <Hotkey keys='ArrowLeft' action='seekStep' value={-1} />
          <Hotkey keys='ArrowRight' action='seekStep' value={1} />

          <Controls.Root>
            <Controls.Content className='group/panel absolute inset-0'>
              <PlayButton
                className='absolute inset-0 size-full bg-transparent group-not-data-visible/panel:pointer-events-none group-not-data-visible/panel:opacity-0'
                tabIndex={-1}
                aria-hidden='true'
              />
              <div
                className={cn(
                  'absolute inset-x-0 bottom-0 flex items-center gap-0.75 px-2 pt-5.75 pb-0.75 font-mono text-sm leading-none font-emphasis tracking-[-.045em] tabular-nums select-none',
                  'bg-[linear-gradient(transparent,#1111158c_27%,#151518ee_64%,#151518fa)] [transition:opacity_180ms] motion-reduce:transition-none',
                  'group-not-data-visible/panel:[&:not(:has(:focus-visible,:hover))]:pointer-events-none group-not-data-visible/panel:[&:not(:has(:focus-visible,:hover))]:opacity-0',
                  '@max-[455px]:gap-0 @max-[455px]:bg-[linear-gradient(transparent,#101013e8_36%,#101013)] @max-[455px]:px-0.75 @max-[455px]:pt-3.25 @max-[455px]:pb-0 @max-[455px]:text-xs/none',
                )}
              >
                <PlayButton ref={transportRef} className={controlClassName} label={playback} title={playback}>
                  {ended ? (
                    <RotateCcwIcon aria-hidden='true' />
                  ) : (
                    <TransportIcon aria-hidden='true' className='fill-current' />
                  )}
                </PlayButton>
                {!silent && (
                  <MuteButton className={controlClassName} label={sound} title={sound}>
                    {muted ? <VolumeXIcon aria-hidden='true' /> : <Volume2Icon aria-hidden='true' />}
                  </MuteButton>
                )}

                {ended ? <span>{end}</span> : <Time.Value type='current' />}
                <TimeSlider.Root
                  className={cn(
                    'group/rail relative mx-3 flex h-11 min-w-0 flex-1 cursor-pointer touch-pan-y items-center @max-[455px]:mx-2.25',
                    focusClassName,
                  )}
                  label={m.video_seek()}
                  step={1}
                  pauseOnDrag
                >
                  <TimeSlider.Track className='h-1 w-full rounded-xs bg-[linear-gradient(to_right,var(--vp-accent)_var(--media-slider-fill,0%),#ffffff4d_var(--media-slider-fill,0%))]' />
                  <TimeSlider.Thumb className='absolute top-1/2 left-(--media-slider-fill,0%) size-3 transform-[translate(-50%,-50%)] rounded-full border border-[#ffa47b] bg-(--vp-accent) outline-none' />
                  <TimeSlider.Value
                    className='pointer-events-none absolute bottom-[94%] left-(--media-slider-pointer) transform-[translateX(-50%)] rounded-[5px] bg-[#1b1b1e] px-2 py-1.5 text-white group-[:not([data-pointing],[data-dragging])]/rail:hidden'
                    type='pointer'
                  />
                </TimeSlider.Root>
                <span className='@max-[345px]:hidden'>{end}</span>

                {speed && (
                  <label className={cn(controlClassName, 'ml-1 @max-[455px]:ml-0')}>
                    <span>{speed.rate}×</span>
                    <NativeSelect
                      bare
                      className='absolute inset-0 size-full cursor-pointer bg-[Canvas] text-base/none text-[CanvasText] opacity-0'
                      aria-label={m.video_speed()}
                      title={m.video_speed()}
                      value={speed.value}
                      onChange={(event) => {
                        speed.setValue(event.target.value)
                      }}
                    >
                      {speed.options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.value}×
                        </option>
                      ))}
                    </NativeSelect>
                  </label>
                )}
                <button
                  ref={fullscreenButtonRef}
                  type='button'
                  className={controlClassName}
                  aria-label={fullscreen}
                  title={fullscreen}
                  onClick={toggleFullscreen}
                >
                  {full ? <MinimizeIcon aria-hidden='true' /> : <MaximizeIcon aria-hidden='true' />}
                </button>
              </div>
            </Controls.Content>
          </Controls.Root>
          <BufferingIndicator
            delay={350}
            className={cn(noticeClassName, 'hidden data-visible:block')}
            render={<output />}
          >
            {m.video_loading()}
          </BufferingIndicator>
        </>
      ) : (
        <>
          {artwork ? (
            <VideoCover {...cover} artwork={artwork} duration={end} />
          ) : (
            number !== undefined && <VideoCover {...cover} number={number} duration={end} />
          )}
          {error && <output className={noticeClassName}>{m.video_failure()}</output>}
        </>
      )}
    </Container>
  )
}
