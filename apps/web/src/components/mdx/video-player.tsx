import type { VideoCoverProps } from './video-cover'

import { NativeSelect } from '@detent/ui/components/native-select'
import { css, cx } from '@detent/ui/css'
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

const focusClassName = css({
  '&:is(:focus-visible, :has(:focus-visible))': {
    outlineOffset: '[-3px]',
    outlineWidth: '2px',
    outlineColor: 'video.focus',
    outlineStyle: 'solid',
  },
})

const controlClassName = cx(
  css({
    display: 'grid',
    position: 'relative',
    borderRadius: 'lg',
    minWidth: '11',
    height: '11',
    color: 'white',
    placeItems: 'center',
    _pointerFine: { _hover: { backgroundColor: 'video.hover' } },
    '& > svg': { boxSize: '[1.28rem]' },
  }),
  focusClassName,
)

const noticeClassName = css({
  position: 'absolute',
  bottom: '[18%]',
  left: '[50%]',
  transform: 'translateX(-50%)',
  borderRadius: '[6px]',
  paddingInline: '4',
  paddingBlock: '[.63rem]',
  color: 'white',
  fontSize: 'detail',
  backgroundColor: 'video.controls',
  pointerEvents: 'none',
  whiteSpace: 'nowrap',
  '@container (width < 455px)': { bottom: '[4%]', fontSize: '[.8rem]' },
})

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
      className={css(
        {
          '&:fullscreen': { borderRadius: 'none', boxSize: 'full', margin: '0', backgroundColor: 'black' },
          '&:fullscreen video': { height: 'full' },
        },
        expanded && {
          zIndex: '[9999]',
          inset: '0',
          position: 'fixed',
          borderRadius: 'none',
          borderWidth: '0px',
          boxSize: 'full',
          maxWidth: '[none]',
          maxHeight: '[none]',
          margin: '0',
          padding: '0',
          backgroundColor: 'black',
          '& video': { height: 'full' },
        },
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
            <Controls.Content className={cx('video-panel', css({ inset: '0', position: 'absolute' }))}>
              <PlayButton
                className={css({
                  inset: '0',
                  position: 'absolute',
                  boxSize: 'full',
                  backgroundColor: 'transparent',
                  ':where(.video-panel):not([data-visible]) &': { opacity: 0, pointerEvents: 'none' },
                })}
                tabIndex={-1}
                aria-hidden='true'
              />
              <div
                className={css({
                  display: 'flex',
                  insetInline: '0',
                  position: 'absolute',
                  bottom: '0',
                  gap: '0.75',
                  alignItems: 'center',
                  paddingInline: '2',
                  paddingBottom: '0.75',
                  paddingTop: '5.75',
                  fontFamily: 'mono',
                  fontSize: 'sm',
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 'emphasis',
                  letterSpacing: '[-.045em]',
                  lineHeight: 'none',
                  backgroundImage: '[linear-gradient(transparent, #1111158c 27%, #151518ee 64%, #151518fa)]',
                  userSelect: 'none',
                  transition: '[opacity 180ms]',
                  _motionReduce: { transitionProperty: 'none' },
                  ':where(.video-panel):not([data-visible]) &': {
                    '&:not(:has(:focus-visible, :hover))': {
                      opacity: 0,
                      pointerEvents: 'none',
                    },
                  },
                  '@container (width < 455px)': {
                    gap: '0',
                    paddingInline: '0.75',
                    paddingBottom: '0',
                    paddingTop: '3.25',
                    fontSize: 'xs',
                    lineHeight: 'none',
                    backgroundImage: '[linear-gradient(transparent, #101013e8 36%, #101013)]',
                  },
                })}
              >
                <PlayButton ref={transportRef} className={controlClassName} label={playback} title={playback}>
                  {ended ? (
                    <RotateCcwIcon aria-hidden='true' />
                  ) : (
                    <TransportIcon aria-hidden='true' className={css({ fill: 'currentColor' })} />
                  )}
                </PlayButton>
                {!silent && (
                  <MuteButton className={controlClassName} label={sound} title={sound}>
                    {muted ? <VolumeXIcon aria-hidden='true' /> : <Volume2Icon aria-hidden='true' />}
                  </MuteButton>
                )}

                {ended ? <span>{end}</span> : <Time.Value type='current' />}
                <TimeSlider.Root
                  className={cx(
                    'video-rail',
                    css({
                      cursor: 'pointer',
                      display: 'flex',
                      position: 'relative',
                      flex: '1',
                      alignItems: 'center',
                      minWidth: '0',
                      height: '11',
                      marginInline: '3',
                      touchAction: 'pan-y',
                      '@container (width < 455px)': { marginInline: '2.25' },
                    }),
                    focusClassName,
                  )}
                  label={m.video_seek()}
                  step={1}
                  pauseOnDrag
                >
                  <TimeSlider.Track
                    className={css({
                      borderRadius: 'xs',
                      width: 'full',
                      height: '1',
                      backgroundImage:
                        '[linear-gradient(to right, var(--vp-accent) var(--media-slider-fill, 0%), #ffffff4d var(--media-slider-fill, 0%))]',
                    })}
                  />
                  <TimeSlider.Thumb
                    className={css({
                      position: 'absolute',
                      left: 'var(--media-slider-fill, 0%)',
                      top: '[50%]',
                      transform: 'translate(-50%, -50%)',
                      borderColor: 'video.border',
                      borderRadius: 'full',
                      borderWidth: '1px',
                      boxSize: '3',
                      backgroundColor: 'var(--vp-accent)',
                      outlineStyle: 'none',
                    })}
                  />
                  <TimeSlider.Value
                    className={css({
                      position: 'absolute',
                      bottom: '[94%]',
                      left: 'var(--media-slider-pointer)',
                      transform: 'translateX(-50%)',
                      borderRadius: '[5px]',
                      paddingInline: '2',
                      paddingBlock: '1.5',
                      color: 'white',
                      backgroundColor: 'video.panel',
                      pointerEvents: 'none',
                      ':where(.video-rail):is(:not([data-pointing], [data-dragging])) &': { display: 'none' },
                    })}
                    type='pointer'
                  />
                </TimeSlider.Root>
                <span className={css({ '@container (width < 345px)': { display: 'none' } })}>{end}</span>

                {speed && (
                  <label
                    className={cx(
                      controlClassName,
                      css({ marginLeft: '1', '@container (width < 455px)': { marginLeft: '0' } }),
                    )}
                  >
                    <span>{speed.rate}×</span>
                    <NativeSelect
                      bare
                      className={css({
                        cursor: 'pointer',
                        inset: '0',
                        position: 'absolute',
                        boxSize: 'full',
                        color: 'system.canvasText',
                        fontSize: 'md',
                        lineHeight: 'none',
                        backgroundColor: 'system.canvas',
                        opacity: 0,
                      })}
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
            className={cx(noticeClassName, css({ display: 'none', '&[data-visible]': { display: 'block' } }))}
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
