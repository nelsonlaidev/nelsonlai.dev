import { Button } from '@detent/ui/components/button'
import { Slider } from '@detent/ui/components/slider'
import { css, cx } from '@detent/ui/css'
import { useInView } from 'motion/react'
import { useRef, useState } from 'react'

import { RotaryDial } from '@/components/rotary-dial'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { instruments } from '@/lib/devices'
import { placement } from '@/lib/projection'
import layout from '@/routes/_main/-components/home/nl01.json'
import { useInstrumentDisplay } from '@/routes/_main/-components/home/use-instrument-display'

const { size, controls } = layout
const { screen, knob } = controls
const [width = 1, height = 1] = size
const scenes = ['Terrain', 'Waves', 'Orbits']
const labs = {
  layers: '01 / Assembly',
  lighting: '02 / Lighting',
  projection: '03 / Registration',
  display: '04 / Canvas',
  dial: '05 / Input',
}

type Lab = keyof typeof labs

function Choices(props: { labels: string[]; active: number; choose: (index: number) => void }) {
  const { labels, active, choose } = props

  return (
    <div className={css({ display: 'flex', gap: '2', justifyContent: 'center', flexWrap: 'wrap' })}>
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
      <div className={css({ position: 'relative', borderRadius: 'lg', overflow: 'hidden' })}>
        <img
          loading='lazy'
          width={1080}
          height={810}
          className={css({ width: 'full' })}
          src='/images/blog/blender-to-react/wire.webp'
          alt='NL–01 wireframe and finished enclosure in the same camera position'
        />
        <img
          loading='lazy'
          width={1080}
          height={810}
          className={css({ inset: '0', position: 'absolute', width: 'full' })}
          src='/images/blog/blender-to-react/render.webp'
          alt=''
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        />
        <span
          className={css({
            insetBlock: '0',
            position: 'absolute',
            width: 'px',
            backgroundColor: 'instrument.signal',
            pointerEvents: 'none',
          })}
          style={{ left: `${split}%` }}
        />
      </div>
      <Slider label='Rendered area' unit='%' value={split} onValueChange={setSplit} />
    </>
  )
}

// Only the homepage mirrors the clock minute outside the canvas.
function ignoreMinute() {}

function Display(props: { index: number; mode?: 'projects' | 'clock' | 'fm' }) {
  const { index, mode = 'projects' } = props
  const screenRef = useRef<HTMLCanvasElement>(null)
  const visible = useInView(screenRef)
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const title = { clock: 'Hong Kong', fm: 'Spectrum', projects: scenes[index] ?? '' }[mode]

  useInstrumentDisplay({
    screenRef,
    visible,
    paused,
    still: reduced,
    setMinute: ignoreMinute,
    display: {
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
      className={css({
        display: 'block',
        borderRadius: '[6%]',
        boxSize: 'full',
        backgroundColor: 'instrument.screen',
        overflow: 'hidden',
        _focusVisible: {
          outlineOffset: '[2px]',
          outlineWidth: '2px',
          outlineColor: 'instrument.signal',
          outlineStyle: 'solid',
        },
      })}
      aria-label={`${paused ? 'Resume' : 'Pause'} ${title} display`}
      onClick={() => {
        setPaused(!paused)
      }}
    >
      <canvas className={css({ boxSize: 'full' })} ref={screenRef} width={900} height={534} />
    </button>
  )
}

function ScreenLab() {
  const [index, setIndex] = useState(0)
  const modes = ['projects', 'fm', 'clock'] as const

  return (
    <>
      <div className={css({ aspectRatio: '[900/534]', maxWidth: '96', width: 'full', marginInline: 'auto' })}>
        <Display key={index} index={0} mode={modes[index] ?? 'projects'} />
      </div>
      <Choices labels={['Terrain', 'Spectrum', 'Clock']} active={index} choose={setIndex} />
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
      <div className={css({ display: 'grid', placeItems: 'center' })} style={{ aspectRatio: `${width}/${height}` }}>
        <div className={css({ position: 'relative', userSelect: 'none' })} style={{ width: `${scale}%` }}>
          <img
            loading='lazy'
            className={css({ width: 'full', _dark: { display: 'none' } })}
            width={width}
            height={height}
            src={instruments.nl01.src}
            alt='NL–01 enclosure'
          />
          <img
            loading='lazy'
            className={css({ display: 'none', width: 'full', _dark: { display: 'block' } })}
            width={width}
            height={height}
            src={instruments.nl01.dark}
            alt='NL–01 enclosure in night lighting'
          />
          {guides && (
            <>
              <div
                className={css({
                  position: 'absolute',
                  borderColor: 'white',
                  borderWidth: '2px',
                  backgroundColor: 'white/10',
                  borderStyle: 'dashed',
                })}
                style={{ ...style, transform: projected ? style.transform : 'translate(-50%, -50%)' }}
              />
              {screen.corners.map(([x = 0, y = 0]) => (
                <span
                  key={x}
                  className={css({
                    position: 'absolute',
                    translate: '[-50% -50%]',
                    borderRadius: 'full',
                    boxSize: '2.5',
                    backgroundColor: 'instrument.signal',
                    boxShadow: '[0 0 0 1px color-mix(in oklab, #000 50%, transparent)]',
                  })}
                  style={{ left: `${(100 * x) / width}%`, top: `${(100 * y) / height}%` }}
                />
              ))}
            </>
          )}
          {live && (
            <>
              <div className={css({ position: 'absolute' })} style={style}>
                <Display key={index} index={index} />
              </div>
              <RotaryDial
                label='Select a pattern'
                active={index}
                count={scenes.length}
                value={scenes[index] ?? ''}
                style={{ ...placement(size, knob), position: 'absolute' }}
                choose={choose}
                play={() => {
                  choose(index + 1)
                }}
                angleStep={1.05}
                travel={0.46}
                minimum={26}
              >
                <svg
                  aria-hidden='true'
                  className={css({ boxSize: 'full', pointerEvents: 'none' })}
                  viewBox='-180 -180 360 360'
                >
                  <rect {...knob.needle} transform={`rotate(${angle})`} fill='#ff6321' />
                </svg>
              </RotaryDial>
            </>
          )}
        </div>
      </div>
      {lab === 'layers' && <Choices labels={['Case', 'Corners', 'Live']} active={layer} choose={setLayer} />}
      {lab === 'projection' && (
        <>
          <Choices labels={['Flat', 'Projected']} active={projected} choose={setProjected} />
          <div
            className={css({
              color: 'copy',
              fontFamily: 'mono',
              fontSize: 'xs',
              lineHeight: 'xs',
              textAlign: 'center',
            })}
          >
            matrix({(projected ? screen.matrix : [1, 0, 0, 1]).map((n) => n.toFixed(3)).join(', ')}, 0, 0)
          </div>
          <Slider label='Panel width' min={45} max={100} unit='%' value={scale} onValueChange={setScale} />
        </>
      )}
      {lab === 'dial' && (
        <>
          <Choices labels={scenes} active={index} choose={choose} />
          <output
            className={css({
              color: 'copy',
              fontFamily: 'mono',
              fontSize: 'xs',
              lineHeight: 'xs',
              textAlign: 'center',
            })}
          >
            Index {index} · {angle}° · {scenes[index]}
          </output>
        </>
      )}
    </>
  )
}

export default function InstrumentLab(props: { lab: Lab }) {
  const { lab } = props

  return (
    <figure
      className={cx(
        'not-prose',
        css({
          display: 'grid',
          gap: '4',
          borderColor: 'var(--edge)',
          borderRadius: 'xl',
          borderWidth: '1px',
          minWidth: '0',
          marginBlock: '7',
          padding: '4',
          color: 'foreground',
          backgroundColor: 'panel',
          sm: { padding: '6' },
        }),
      )}
    >
      <figcaption
        className={css({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: 'copy',
          fontFamily: 'mono',
          fontSize: 'xs',
          lineHeight: 'xs',
        })}
      >
        <span>{labs[lab]}</span>
        <span>NL–01</span>
      </figcaption>
      {lab === 'lighting' && <Comparison />}
      {lab === 'display' && <ScreenLab />}
      {lab !== 'lighting' && lab !== 'display' && <Panel lab={lab} />}
    </figure>
  )
}
