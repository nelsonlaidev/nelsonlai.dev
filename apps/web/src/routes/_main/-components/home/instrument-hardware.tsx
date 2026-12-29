import { devices } from '@nelsonlaidev/brand/devices'
import { placement } from '@nelsonlaidev/brand/projection'
import projection from '@nelsonlaidev/brand/projections/nl01.json'
import { useHydrated } from '@tanstack/react-router'
import { use, useEffect, useId, useRef, useState } from 'react'

import { SiteControlsContext } from '@/components/main-layout'
import { RotaryDial } from '@/components/rotary-dial'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { m } from '@/paraglide/messages'

import { instrumentArtwork } from './instrument-artwork'

const { size, controls, masks, feather } = projection
const { knob } = controls
const [screenX = 1, screenY = 0] = controls.screen.matrix
const shadowAngle = `${Math.atan2(screenY, screenX)}rad`

type Key = keyof typeof masks
export type ExtraChannel = 'boat' | 'fm'

type InstrumentHardwareProps = {
  machineRef: React.RefObject<HTMLFieldSetElement | null>
  screenRef: React.RefObject<HTMLCanvasElement | null>
  visible: boolean
  dial: Pick<React.ComponentProps<typeof RotaryDial>, 'label' | 'value' | 'active' | 'count' | 'choose' | 'play'>
  playDisabled: boolean
  keyLabels: Record<Key, string>
  extra: ExtraChannel | null
  onExtraChange: (extra: ExtraChannel | null) => void
}

export function InstrumentHardware(props: InstrumentHardwareProps) {
  const { machineRef, screenRef, visible, dial, keyLabels, extra, onExtraChange } = props
  const { active, count, choose, play } = dial
  const hydrated = useHydrated()
  const reduced = useReducedMotion()
  const edgeId = useId()
  const wellsId = useId()
  const dark = use(SiteControlsContext)?.dark
  const [dayReady, setDayReady] = useState(false)
  const [nightReady, setNightReady] = useState(false)

  const [pressed, setPressed] = useState<Key | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const pressRef = useRef<{ key: Key; at: number; active: boolean; clicked: boolean } | null>(null)

  useEffect(() => {
    const images = machineRef.current?.querySelectorAll<HTMLImageElement>('img[data-hardware]')
    if (!images) return

    // A preloaded image can finish before React attaches its load listener.
    const controller = new AbortController()
    for (const image of images) {
      const markReady = image.dataset.hardware === 'dark' ? setNightReady : setDayReady
      if (image.naturalWidth) {
        markReady(true)
      } else {
        image.addEventListener(
          'load',
          () => {
            markReady(true)
          },
          { once: true, signal: controller.signal },
        )
      }
    }

    return () => {
      controller.abort()
    }
  }, [machineRef])

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current)
    }
  }, [])

  function press(key: Key) {
    clearTimeout(timerRef.current)
    pressRef.current = { key, at: performance.now(), active: true, clicked: false }
    setPressed(key)
  }

  // Keep a quick tap visible for 100 ms, unless the press was canceled.
  function lift(key: Key, immediate = false) {
    const current = pressRef.current
    if (!current || current.key !== key || (!immediate && !current.active)) return

    clearTimeout(timerRef.current)
    current.active = false
    if (current.clicked) pressRef.current = null
    const remaining = immediate ? 0 : Math.max(0, 100 - (performance.now() - current.at))
    if (remaining === 0) {
      setPressed((value) => (value === key ? null : value))
      return
    }
    timerRef.current = setTimeout(() => {
      setPressed((value) => (value === key ? null : value))
    }, remaining)
  }

  const boatLabel = extra === 'boat' ? devices.nl01.code : `${devices.nl01.code} · ${m.studio_boat()}`
  const grilleLabel =
    extra === 'fm' ? `${m.common_labels_close()} · ${devices.nl01.code} FM` : `${devices.nl01.code} FM`

  return (
    <fieldset
      ref={machineRef}
      aria-label={devices.nl01.code}
      data-machine=''
      data-hydrated={hydrated ? '' : undefined}
      className='relative w-[93%] select-none [grid-area:1/1/2/2] max-[801px]:w-[96%]'
      style={{ aspectRatio: size.join('/'), '--shadow-angle': shadowAngle }}
      onPointerMove={(event) => {
        if (reduced || event.buttons !== 0 || event.pointerType !== 'mouse') return
        const node = event.currentTarget
        const rect = node.getBoundingClientRect()
        node.style.setProperty('--ry', `${((event.clientX - rect.left) / rect.width - 0.5) * 4}deg`)
        node.style.setProperty('--rx', `${(0.5 - (event.clientY - rect.top) / rect.height) * 4}deg`)
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty('--ry')
        event.currentTarget.style.removeProperty('--rx')
      }}
    >
      {/* Keep the last loaded image underneath the controls until the other theme is ready. */}
      <img
        {...instrumentArtwork.light}
        alt=''
        loading={hydrated && !dark ? 'eager' : 'lazy'}
        fetchPriority={hydrated && !dark ? 'high' : 'auto'}
        width={size[0]}
        height={size[1]}
        data-hardware='light'
        className={dayReady && !nightReady ? undefined : 'dark:hidden'}
      />
      <img
        {...instrumentArtwork.dark}
        alt=''
        loading={dark ? 'eager' : 'lazy'}
        fetchPriority={dark ? 'high' : 'auto'}
        width={size[0]}
        height={size[1]}
        data-hardware='dark'
        className={nightReady && !dayReady ? undefined : 'hidden dark:block'}
      />
      <svg
        aria-hidden='true'
        viewBox={`0 0 ${size.join(' ')}`}
        className='pointer-events-none absolute inset-0 size-full'
      >
        <defs>
          <filter id={edgeId}>
            <feGaussianBlur stdDeviation={feather} />
          </filter>
          <mask id={wellsId} maskUnits='userSpaceOnUse' x='0' y='0' width={size[0]} height={size[1]}>
            {pressed && (
              <rect
                filter={`url(#${edgeId})`}
                fill='white'
                transform={`matrix(${[...masks[pressed].matrix, ...masks[pressed].center].join(' ')})`}
                x={-(masks[pressed].size[0] ?? 0) / 2}
                y={-(masks[pressed].size[1] ?? 0) / 2}
                width={masks[pressed].size[0]}
                height={masks[pressed].size[1]}
                rx={masks[pressed].radius}
              />
            )}
          </mask>
        </defs>
        <g mask={`url(#${wellsId})`}>
          {hydrated && visible && (
            <image href={dark ? devices.nl01.darkPressed : devices.nl01.pressed} width={size[0]} height={size[1]} />
          )}
        </g>
        <g transform={`matrix(${[...knob.matrix, ...knob.center].join(' ')})`}>
          <g
            data-needle=''
            className='stroke-current stroke-[1.7]'
            style={{ transform: `rotate(${knob.sweep * (active / Math.max(1, count - 1) - 0.5)}deg)` }}
          >
            <rect {...knob.needle} fill='#ff5a18' />
          </g>
        </g>
      </svg>
      <button
        type='button'
        style={placement(size, controls.etch)}
        className='min-h-6.5'
        aria-label={boatLabel}
        title={boatLabel}
        aria-pressed={extra === 'boat'}
        onClick={() => {
          onExtraChange(extra === 'boat' ? null : 'boat')
        }}
      />
      <button
        type='button'
        style={placement(size, controls.screen)}
        className='overflow-hidden rounded-[6%]'
        aria-label={keyLabels.play}
        title={keyLabels.play}
        disabled={props.playDisabled}
        onClick={play}
      >
        <canvas className='size-full' ref={screenRef} width='900' height='534' />
      </button>
      <RotaryDial
        {...dial}
        style={placement(size, knob)}
        angleStep={extra === 'boat' ? 0.35 : 1.05}
        travel={extra === 'boat' ? 0.19 : 0.46}
        minimum={extra === 'boat' ? 12 : 26}
      />

      {(['prev', 'next', 'play'] as const).map((key) => (
        <button
          key={key}
          type='button'
          className='rounded-[14%]'
          style={placement(size, controls[key])}
          disabled={key === 'play' && props.playDisabled}
          aria-label={keyLabels[key]}
          title={keyLabels[key]}
          onPointerDown={(event) => {
            if (event.isPrimary && event.button === 0) press(key)
          }}
          onKeyDown={(event) => {
            if (event.key !== ' ' && event.key !== 'Enter') return
            if (event.repeat) event.preventDefault()
            else press(key)
          }}
          onKeyUp={(event) => {
            if (event.key === ' ' || event.key === 'Enter') lift(key)
          }}
          onBlur={() => {
            lift(key, true)
          }}
          onPointerCancel={() => {
            lift(key, true)
          }}
          onPointerLeave={() => {
            lift(key, true)
          }}
          onPointerUp={() => {
            lift(key)
          }}
          onClick={(event) => {
            const current = pressRef.current
            if (current?.key === key && !current.clicked) {
              current.clicked = true
              if (!current.active) pressRef.current = null
            } else if (event.detail === 0) {
              // Assistive technology can issue a click without a preceding press.
              press(key)
              if (pressRef.current) pressRef.current.clicked = true
              lift(key)
            }
            if (key === 'play') play()
            else choose(active + (key === 'next' ? 1 : -1))
          }}
        />
      ))}
      <button
        type='button'
        style={placement(size, controls.grille)}
        aria-label={grilleLabel}
        title={grilleLabel}
        className='min-h-10 rounded-lg'
        aria-pressed={extra === 'fm'}
        onClick={() => {
          onExtraChange(extra === 'fm' ? null : 'fm')
        }}
      />
    </fieldset>
  )
}
