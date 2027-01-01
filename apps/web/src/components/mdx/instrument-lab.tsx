import { devices } from '@nelsonlaidev/devices'
import { useInstrumentDisplay } from '@nelsonlaidev/devices/nl01/display'
import { placement } from '@nelsonlaidev/devices/projection'
import projection from '@nelsonlaidev/devices/projections/nl01.json'
import { RotaryDial } from '@nelsonlaidev/devices/rotary-dial'
import { useInView } from '@nelsonlaidev/devices/use-in-view'
import { useReducedMotion } from '@nelsonlaidev/devices/use-reduced-motion'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Slider } from '@nelsonlaidev/ui/components/slider'
import { useRef, useState } from 'react'

import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

const { size, controls } = projection
const { screen, knob } = controls
const [width = 1, height = 1] = size
const scenes = [m.lab_terrain, m.lab_waves, m.lab_orbits]
const labs = {
  layers: m.lab_layers,
  lighting: m.lab_lighting,
  projection: m.lab_projection,
  display: m.lab_display,
  dial: m.lab_dial,
}

type Lab = keyof typeof labs

function Choices(props: { labels: string[]; active: number; choose: (index: number) => void }) {
  const { labels, active, choose } = props

  return (
    <div className='flex flex-wrap justify-center gap-2'>
      {labels.map((label, index) => (
        <Button
          key={label}
          size='sm'
          variant={index === active ? 'default' : 'outline'}
          aria-pressed={index === active}
          onClick={() => {
            choose(index)
          }}
        >
          {label}
        </Button>
      ))}
    </div>
  )
}

function Comparison() {
  const [split, setSplit] = useState(50)

  return (
    <>
      <div className='relative overflow-hidden rounded-lg'>
        <img
          loading='lazy'
          width={1080}
          height={810}
          className='w-full'
          src='/images/blog/blender-to-react/wire.webp'
          alt={m.lab_compare({ code: devices.nl01.code })}
        />
        <img
          loading='lazy'
          width={1080}
          height={810}
          className='absolute inset-0 w-full'
          src='/images/blog/blender-to-react/render.webp'
          alt=''
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        />
        <span className='pointer-events-none absolute inset-y-0 w-px bg-[#ff6321]' style={{ left: `${split}%` }} />
      </div>
      <Slider label={m.lab_area()} unit='%' value={split} onValueChange={setSplit} />
    </>
  )
}

function Display(props: { index: number; mode?: 'projects' | 'clock' | 'fm' }) {
  const { index, mode = 'projects' } = props
  const screenRef = useRef<HTMLCanvasElement>(null)
  const visible = useInView(screenRef)
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const title = { clock: m.common_hong_kong(), fm: m.lab_spectrum(), projects: scenes[index]?.() ?? '' }[mode]

  useInstrumentDisplay({
    screenRef,
    visible,
    paused,
    still: reduced,
    display: {
      locale: getLocale(),
      soundError: m.studio_sound_error(),
      period: m.common_period(),
      boat: m.studio_boat(),
      firstWebsite: m.studio_first_website(),
      mode,
      active: index,
      count: scenes.length,
      title,
      value: '',
      source: '',
      missing: false,
      playing: true,
      audioError: false,
      track: undefined,
      zone: 'Asia/Hong_Kong',
      hour12: false,
    },
  })

  return (
    <button
      type='button'
      className='block size-full overflow-hidden rounded-[6%] bg-[#101112] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff6321]'
      aria-label={paused ? m.lab_resume({ title }) : m.lab_pause({ title })}
      onClick={() => {
        setPaused(!paused)
      }}
    >
      <canvas className='size-full' ref={screenRef} width={900} height={534} />
    </button>
  )
}

function ScreenLab() {
  const [index, setIndex] = useState(0)
  const modes = ['projects', 'fm', 'clock'] as const

  return (
    <>
      <div className='mx-auto aspect-900/534 w-full max-w-96'>
        <Display key={index} index={0} mode={modes[index] ?? 'projects'} />
      </div>
      <Choices labels={[m.lab_terrain(), m.lab_spectrum(), m.studio_clock()]} active={index} choose={setIndex} />
    </>
  )
}

function Panel(props: { lab: 'layers' | 'projection' | 'dial' }) {
  const { lab } = props
  const [layer, setLayer] = useState(2)
  const [scale, setScale] = useState(100)
  const [projected, setProjected] = useState(1)
  const [index, setIndex] = useState(1)
  const angle = knob.sweep * (index / (scenes.length - 1) - 0.5)
  const guides = lab === 'projection' || (lab === 'layers' && layer === 1)
  const live = lab === 'dial' || (lab === 'layers' && layer === 2)
  const style = placement(size, screen)

  function choose(next: number) {
    setIndex(((next % scenes.length) + scenes.length) % scenes.length)
  }

  return (
    <>
      <div className='grid place-items-center' style={{ aspectRatio: `${width}/${height}` }}>
        <div className='relative select-none' style={{ width: `${scale}%` }}>
          <img
            loading='lazy'
            className='w-full dark:hidden'
            width={width}
            height={height}
            src={devices.nl01.src}
            alt={m.lab_enclosure({ code: devices.nl01.code })}
          />
          <img
            loading='lazy'
            className='hidden w-full dark:block'
            width={width}
            height={height}
            src={devices.nl01.dark}
            alt={m.lab_night({ code: devices.nl01.code })}
          />
          {guides && (
            <>
              <div
                className='absolute border-2 border-dashed border-white bg-white/10'
                style={{ ...style, transform: projected ? style.transform : 'translate(-50%, -50%)' }}
              />
              {screen.corners.map(([x = 0, y = 0]) => (
                <span
                  key={x}
                  className='absolute size-2.5 -translate-1/2 rounded-full bg-[#ff6321] ring-1 ring-black/50'
                  style={{ left: `${(100 * x) / width}%`, top: `${(100 * y) / height}%` }}
                />
              ))}
            </>
          )}
          {live && (
            <>
              <div className='absolute' style={style}>
                <Display key={index} index={index} />
              </div>
              <RotaryDial
                label={m.lab_pattern()}
                active={index}
                count={scenes.length}
                value={scenes[index]?.() ?? ''}
                style={{ ...placement(size, knob), position: 'absolute' }}
                choose={choose}
                play={() => {
                  choose(index + 1)
                }}
                angleStep={1.05}
                travel={0.46}
                minimum={26}
              >
                <svg aria-hidden='true' className='pointer-events-none size-full' viewBox='-180 -180 360 360'>
                  <rect {...knob.needle} transform={`rotate(${angle})`} fill='#ff6321' />
                </svg>
              </RotaryDial>
            </>
          )}
        </div>
      </div>
      {lab === 'layers' && (
        <Choices labels={[m.lab_case(), m.lab_corners(), m.lab_live()]} active={layer} choose={setLayer} />
      )}
      {lab === 'projection' && (
        <>
          <Choices labels={[m.lab_flat(), m.lab_projected()]} active={projected} choose={setProjected} />
          <div className='text-center font-mono text-xs text-copy'>
            matrix({(projected ? screen.matrix : [1, 0, 0, 1]).map((n) => n.toFixed(3)).join(', ')}, 0, 0)
          </div>
          <Slider label={m.lab_width()} min={45} max={100} unit='%' value={scale} onValueChange={setScale} />
        </>
      )}
      {lab === 'dial' && (
        <>
          <Choices labels={scenes.map((label) => label())} active={index} choose={choose} />
          <output className='text-center font-mono text-xs text-copy'>
            {m.lab_index({ index })} · {angle}° · {scenes[index]?.()}
          </output>
        </>
      )}
    </>
  )
}

export default function InstrumentLab(props: { lab: Lab }) {
  const { lab } = props

  return (
    <figure className='not-prose my-7 grid min-w-0 gap-4 rounded-xl border border-edge bg-panel p-4 text-foreground sm:p-6'>
      <figcaption className='flex items-center justify-between font-mono text-xs text-copy'>
        <span>{labs[lab]()}</span>
        <span>{devices.nl01.code}</span>
      </figcaption>
      {lab === 'lighting' && <Comparison />}
      {lab === 'display' && <ScreenLab />}
      {lab !== 'lighting' && lab !== 'display' && <Panel lab={lab} />}
    </figure>
  )
}
