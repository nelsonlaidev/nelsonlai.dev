import { useEffect, useRef } from 'react'

import { createDisplay } from './display'

type DisplayOptions = {
  screenRef: React.RefObject<HTMLCanvasElement | null>
  display: Parameters<typeof createDisplay>[1]
  visible: boolean
  paused?: boolean
  still: boolean
  setMinute?: (value: number) => void
}

export function useInstrumentDisplay(options: DisplayOptions) {
  const { screenRef, display, visible, paused, still, setMinute } = options
  const lastPaintedTimeRef = useRef<number | undefined>(undefined)

  const {
    locale,
    soundError,
    period,
    boat,
    firstWebsite,
    mode,
    active,
    count,
    title,
    value,
    metricId,
    source,
    missing,
    playing,
    audioError,
    zone,
    hour12,
  } = display
  const trackTitle = display.track?.title
  const artist = display.track?.artist

  useEffect(() => {
    const canvas = screenRef.current
    const context = canvas?.getContext('2d')
    if (!visible || paused || !context || !canvas) return

    const draw = createDisplay(context, {
      locale,
      soundError,
      period,
      boat,
      firstWebsite,
      mode,
      active,
      count,
      title,
      value,
      metricId,
      source,
      missing,
      playing,
      audioError,
      zone,
      hour12,
      track: trackTitle && artist ? { title: trackTitle, artist } : undefined,
    })
    let frame = 0
    let clock: ReturnType<typeof setTimeout>
    let last = -100
    let animationOffset = 0

    function paint(time: number) {
      if (document.hidden) return
      if (time - last >= 42 || !frame) {
        const animationTime = time - animationOffset
        draw(still ? 0 : animationTime / 1000)
        if (paused !== undefined && !still) lastPaintedTimeRef.current = animationTime
        last = time
      }

      if (mode === 'clock') {
        setMinute?.(Math.floor(Date.now() / 60_000))
        clock = setTimeout(
          () => {
            paint(performance.now())
          },
          1020 - (Date.now() % 1000),
        )
      } else if (!still) {
        frame = requestAnimationFrame(paint)
      }
    }

    function refresh() {
      cancelAnimationFrame(frame)
      clearTimeout(clock)
      last = -100
      const now = performance.now()
      animationOffset = now - (lastPaintedTimeRef.current ?? now)
      paint(now)
    }

    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(clock)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [
    locale,
    soundError,
    period,
    boat,
    firstWebsite,
    mode,
    active,
    count,
    title,
    value,
    metricId,
    source,
    missing,
    playing,
    audioError,
    zone,
    hour12,
    trackTitle,
    artist,
    screenRef,
    still,
    visible,
    paused,
    setMinute,
  ])
}
