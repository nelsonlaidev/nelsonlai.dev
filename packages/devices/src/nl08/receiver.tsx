import { devices } from '@nelsonlaidev/devices'
import projection from '@nelsonlaidev/devices/projections/nl08.json'
import { RotaryDial } from '@nelsonlaidev/devices/rotary-dial'
import { useDeviceEntry } from '@nelsonlaidev/devices/use-device-entry'
import { useInView } from '@nelsonlaidev/devices/use-in-view'
import { useReducedMotion } from '@nelsonlaidev/devices/use-reduced-motion'
import { cn } from '@nelsonlaidev/ui/cn'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { PlayIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { createReceiver } from './receiver-display'

type Labels = {
  commandOpen: string
  error: string
  retry: string
  faultCode: string
  faultPattern: string
  faultRestarting: string
  faultTitle: string
  faultTune: string
  faultWave: string
  navBlog: string
  navGuestbook: string
  navHome: string
  empty: string
  play: string
  tune: string
}

const [width = 1, height = 1] = projection.size
const [left = 0, top = 0, w = 0, h = 0] = projection.pressed

// Use the projected axis lengths so the canvas and dial keep their native proportions before shearing.
function plane(part: number[][]) {
  const [[x = 0, y = 0] = [], [right = 1, upper = 0] = [], [lower = 0, bottom = 1] = []] = part
  const dx = right - x || 1
  const dy = bottom - y || 1

  return {
    left: `${100 * x}%`,
    top: `${100 * y}%`,
    width: `${100 * dx}%`,
    height: `${100 * dy}%`,
    transformOrigin: 'top left',
    transform: `matrix(1,${((upper - y) * height) / (dx * width)},${((lower - x) * width) / (dy * height)},1,0,0)`,
  }
}

export function Receiver(props: {
  retry?: () => void
  visitorColors: readonly string[]
  visitorSprites: ReadonlyArray<readonly number[]>
  labels: Labels
  stageClassName: string
  onOpen: (scene: 'scout' | 'harbour' | 'cartridge' | 'visitors') => Promise<void>
  children: (play: () => void, restarting: boolean) => React.ReactNode
}) {
  const { retry, visitorColors, visitorSprites } = props
  const [channel, setChannel] = useState(0)
  const [restarting, setRestarting] = useState(false)
  const machineRef = useRef<HTMLFieldSetElement>(null)
  const shutdownRef = useRef<Animation | null>(null)
  const audioRef = useRef<AudioContext | null>(null)
  const changedRef = useRef(-500)
  const bootRef = useRef(0)
  const drawRef = useRef<ReturnType<typeof createReceiver> | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const visible = useInView(canvasRef)
  const reduced = useReducedMotion()
  useDeviceEntry(machineRef, 'receiver')

  const fault = !!retry
  const stations = fault
    ? ([
        { scene: 'failure', label: props.labels.faultCode, code: 'ERR' },
        { scene: 'bars', label: props.labels.faultPattern, code: 'RGB' },
        { scene: 'wave', label: props.labels.faultWave, code: 'OSC' },
      ] as const)
    : ([
        { scene: 'noSignal', label: props.labels.empty },
        { scene: 'harbour', label: props.labels.navHome },
        { scene: 'scout', label: 'Scoutly' },
        { scene: 'cartridge', label: props.labels.navBlog },
        { scene: 'visitors', label: props.labels.navGuestbook },
      ] as const)
  const station = stations[channel] ?? stations[0]
  const { scene, label: name } = station
  const tune = fault ? props.labels.faultTune : props.labels.tune
  const action = channel ? name : props.labels.play
  const openLabel = channel ? `${props.labels.commandOpen} · ${name}` : action

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current)
      shutdownRef.current?.cancel()
      shutdownRef.current = null
      void audioRef.current?.close()
    }
  }, [])

  useEffect(() => {
    const context = canvasRef.current?.getContext('2d', { alpha: false })
    if (!context) return

    drawRef.current = createReceiver(context, reduced, visitorColors, visitorSprites)
  }, [reduced, visitorColors, visitorSprites])

  useEffect(() => {
    const draw = drawRef.current
    if (!draw || !visible) return

    const paint = () => {
      if (document.hidden || document.querySelector('dialog[open], [role="dialog"][data-open]')) return

      const now = performance.now()
      const progress = restarting && fault ? Math.min(1, (now - bootRef.current) / 800) : undefined
      draw(
        scene,
        reduced ? 0.52 : now / 1000,
        progress,
        reduced ? 0 : Math.max(0, 1 - (now - changedRef.current) / 150),
      )
    }

    const interval = scene === 'scout' || scene === 'wave' ? 48 : 85
    let timer: ReturnType<typeof setInterval> | undefined
    function syncPlayback() {
      clearInterval(timer)
      if (document.hidden) return

      paint()
      if (!reduced) timer = setInterval(paint, restarting ? 20 : interval)
    }

    syncPlayback()
    document.addEventListener('visibilitychange', syncPlayback)
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback)
      clearInterval(timer)
    }
  }, [scene, reduced, visible, fault, restarting])

  function tick() {
    try {
      if (localStorage.getItem('nl.clicks') !== 'on') return
      const audio = (audioRef.current ??= new AudioContext())
      const { currentTime } = audio
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()

      oscillator.frequency.setValueAtTime(640, currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(108, currentTime + 0.034)
      gain.gain.setValueAtTime(0.064, currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, currentTime + 0.042)

      oscillator.connect(gain).connect(audio.destination)
      oscillator.start()
      oscillator.stop(currentTime + 0.045)
    } catch {
      // Keep the receiver usable when browser storage or audio is disabled.
    }
  }

  function choose(index: number) {
    const next = ((index % stations.length) + stations.length) % stations.length
    if (restarting || channel === next) return

    tick()
    changedRef.current = performance.now()
    setChannel(next)
  }

  function play() {
    if (restarting) return

    if (retry) {
      tick()
      bootRef.current = performance.now()
      setRestarting(true)
      timerRef.current = setTimeout(
        () => {
          setRestarting(false)
          retry()
        },
        reduced ? 0 : 850,
      )
      return
    }

    if (scene === 'noSignal' || scene === 'failure' || scene === 'bars' || scene === 'wave') {
      choose(1)
      return
    }

    tick()
    const destination = scene

    async function navigateToStation() {
      try {
        await props.onOpen(destination)
      } catch {
        toast.add({ type: 'error', title: props.labels.error })
      } finally {
        const animation = shutdownRef.current
        shutdownRef.current = null
        animation?.cancel()
        setRestarting(false)
      }
    }

    const openStation = () => {
      void navigateToStation()
    }

    const canvas = canvasRef.current
    if (reduced || !canvas?.animate) {
      openStation()
      return
    }

    setRestarting(true)
    const shutdown = canvas.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1,.018)', filter: 'brightness(1.8)', offset: 0.66 },
        { transform: 'scale(.02,.018)', opacity: 0 },
      ],
      { duration: 165, easing: 'ease-in', fill: 'forwards' },
    )
    shutdownRef.current = shutdown

    shutdown.addEventListener('finish', openStation, { once: true })
    shutdown.addEventListener(
      'cancel',
      () => {
        if (shutdownRef.current === shutdown) setRestarting(false)
      },
      { once: true },
    )
  }

  return (
    <>
      {props.children(play, restarting)}
      <div
        className={cn(
          props.stageClassName,
          'mx-auto grid w-full min-w-0 grid-cols-[100%] justify-items-center pl-[2%] before:mask-[radial-gradient(ellipse_at_center,black_52%,transparent_78%)] before:[grid-area:1/1/2/2] max-[801px]:max-w-116 max-[801px]:pl-0 dark:before:opacity-19',
        )}
      >
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 [grid-area:1/1/2/2] *:absolute *:top-0 *:left-0 *:size-3 *:bg-[linear-gradient(currentColor,currentColor),linear-gradient(currentColor,currentColor)] *:bg-size-[100%_1px,1px_100%] *:bg-center *:bg-no-repeat *:text-foreground/36 *:even:right-0 *:even:left-auto max-[561px]:*:size-2.5 [&>b:nth-child(n+3)]:top-auto [&>b:nth-child(n+3)]:bottom-0'
        >
          <b />
          <b />
          <b />
          <b />
        </div>
        <fieldset
          id='nl08'
          ref={machineRef}
          aria-label={devices.nl08.code}
          className='@container relative isolate mx-auto w-[min(92%,36rem)] min-w-0 select-none [grid-area:1/1] *:absolute before:absolute before:bottom-[4.5%] before:left-[9%] before:-z-1 before:h-[11%] before:w-[79%] before:transform-[rotate(6deg)] before:rounded-[50%] before:bg-[#1713155c] before:blur-[2.7cqw] max-[801px]:w-full [&_:is(button,div[role=slider]):focus-visible]:shadow-[0_0_0_5px_#222] [&_:is(button,div[role=slider]):focus-visible]:outline-2! [&_:is(button,div[role=slider]):focus-visible]:outline-offset-1! [&_:is(button,div[role=slider]):focus-visible]:outline-white! [&_img]:pointer-events-none dark:[&_img]:brightness-80 dark:[&_img]:contrast-[1.06]'
          style={{ aspectRatio: projection.size.join('/') }}
        >
          <img src={devices.nl08.src} fetchPriority='high' draggable={false} className='inset-0 size-full' alt='' />
          <img
            src={devices.nl08.pressed}
            draggable={false}
            className='opacity-0 [[data-receiver]:has([data-play]:active)_&]:opacity-100'
            alt=''
            style={{
              left: `${left * 100}%`,
              top: `${top * 100}%`,
              width: `${w * 100}%`,
              height: `${h * 100}%`,
              maskImage: 'radial-gradient(ellipse 59% 57%,black 80%,transparent 100%)',
            }}
          />
          <div
            className={cn(
              'pointer-events-none overflow-hidden rounded-[10%/12%] bg-[#09090b] shadow-[0_0_1cqw_#000c] after:absolute after:inset-0 after:rounded-[inherit]',
              'after:bg-[repeating-linear-gradient(0deg,#0003_0_1px,transparent_1px_3px),radial-gradient(ellipse_closest-side_at_26%_-12%,#fff2_0%,transparent_100%)]',
              'after:shadow-[inset_0_0_5cqw_1cqw_#000b,inset_.25cqw_.32cqw_.64cqw_#ffffff38]',
            )}
            style={plane(projection.screen)}
          >
            <canvas
              className='block size-full motion-safe:dark:filter-[brightness(1.065)_saturate(1.06)]'
              ref={canvasRef}
              width={400}
              height={330}
              aria-hidden='true'
            />
            <span className='sr-only'>{fault ? props.labels.faultTitle : 404}</span>
          </div>
          <div
            aria-hidden='true'
            className='grid place-items-center font-mono text-[2.45cqw]/none font-emphasis tracking-[.035em] whitespace-nowrap text-[#ff7133] [text-shadow:0_0_.6cqw_#ff622780]'
            data-counter=''
            style={plane(projection.counter)}
          >
            {'code' in station ? station.code : `CH 0${channel}`}
          </div>
          <RotaryDial
            receiver
            label={tune}
            value={`0${channel} · ${name}`}
            choose={choose}
            play={play}
            count={stations.length}
            active={channel}
            angleStep={(Math.PI * 1.5) / (stations.length - 1)}
            minimum={20}
            travel={0.39}
            style={plane(projection.dial)}
          >
            <span
              className='absolute inset-0 ease-[cubic-bezier(.2,.74,.19,1)] before:absolute before:top-[7%] before:left-[47%] before:h-[31%] before:w-[6%] before:rounded-[.23cqw] before:bg-[#1c1b1c] before:shadow-[0_.13cqw_#fff6] motion-safe:transition-transform motion-safe:duration-190 motion-safe:[[role=slider]:active_&]:duration-80'
              style={{ transform: `rotate(${-135 + (channel * 270) / (stations.length - 1)}deg)` }}
            />
          </RotaryDial>
          <button
            data-play=''
            className='touch-manipulation rounded-[1.2cqw] after:absolute after:inset-x-[-7%] after:inset-y-[-30%]'
            type='button'
            style={plane(projection.key)}
            title={fault ? props.labels.retry : openLabel}
            aria-label={fault ? `${devices.nl08.code} · ${props.labels.retry}` : openLabel}
            disabled={restarting}
            onClick={play}
          />
        </fieldset>
        <fieldset
          aria-label={tune}
          className={cn(
            'relative mt-[1.24rem] flex max-w-full min-w-0 items-center justify-center gap-0.75 font-mono text-compact/none font-book text-copy max-[801px]:mt-[.88rem] max-[801px]:gap-0.5',
            '[&_button]:min-h-[2.6rem] [&_button]:min-w-[2.6rem] [&_button]:rounded-control max-[1051px]:[&_button]:min-w-[2.32rem] max-[801px]:[&_button]:min-w-[min(9.6vw,2.6rem)]',
            '[&_button:not([aria-pressed=true]):hover]:bg-muted [&_button:not([aria-pressed=true]):hover]:text-foreground',
            '[&_button]:aria-pressed:relative [&_button]:aria-pressed:bg-foreground [&_button]:aria-pressed:text-background',
            '[&_button]:aria-pressed:before:absolute [&_button]:aria-pressed:before:bottom-1.25 [&_button]:aria-pressed:before:left-1/2 [&_button]:aria-pressed:before:-translate-x-1/2',
            '[&_button]:aria-pressed:before:h-0.5 [&_button]:aria-pressed:before:w-4 [&_button]:aria-pressed:before:rounded-[1px] [&_button]:aria-pressed:before:bg-orange',
          )}
        >
          {stations.map(({ label, scene }, i) => (
            <button
              key={scene}
              type='button'
              data-press=''
              title={`0${i} · ${label}`}
              aria-label={`0${i} · ${label}`}
              aria-pressed={i === channel}
              onClick={() => {
                choose(i)
              }}
            >
              0{i}
            </button>
          ))}
          <span className='mx-[.6rem] h-5 w-px bg-border max-[801px]:mx-[.27rem]' />
          {fault ? (
            <output className='min-w-[8em] text-center leading-tight max-[801px]:text-[.85rem]'>
              {restarting ? props.labels.faultRestarting : name}
            </output>
          ) : (
            <button
              type='button'
              data-play=''
              disabled={restarting}
              data-press=''
              title={openLabel}
              aria-label={openLabel}
              className='flex w-33 items-center justify-between gap-[.65rem] px-[.65rem] font-sans text-body/tight font-[520] tracking-[-.014em] max-[1051px]:w-[7.6rem] max-[801px]:w-[min(32vw,8rem)] max-[801px]:gap-1 max-[801px]:px-[.27rem] max-[801px]:text-[.88rem]'
              onClick={play}
            >
              <span aria-live='polite' className='truncate'>
                {action}
              </span>
              <PlayIcon aria-hidden='true' className='size-4 shrink-0 fill-orange stroke-orange' />
            </button>
          )}
        </fieldset>
      </div>
    </>
  )
}
