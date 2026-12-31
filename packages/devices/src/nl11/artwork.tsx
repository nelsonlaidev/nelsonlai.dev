import type { PanelState, panelVariants } from './nl11'

import { createRange } from '@nelsonlaidev/utils'

import { devices } from '../devices'
import { panelModel, panelSizes, panelTransforms, sizeLabels } from './nl11'

const images = import.meta.glob<string>('./*.webp', { eager: true, import: 'default' })
const { nl11 } = devices
const {
  size: [width, height],
  led,
  parts,
} = panelModel

// The LCD has English legends like the printed labels on the case.
const styleLabels = ['Primary', 'Secondary', 'Outline', 'Ghost', 'Danger', 'Link'] as const satisfies {
  length: typeof panelVariants.length
} & readonly string[]
const status = { busy: 'Testing', done: 'Done' }
const scale = createRange(31).map((i) => {
  const x = i * 16 - 240
  return <path key={x} d={`M${x} 65v-${i % 6 ? 11 : 21}`} />
})

function move([a, b]: typeof panelModel.slider, amount: number) {
  return `translate(${(b[0] - a[0]) * amount}px, ${(b[1] - a[1]) * amount}px)`
}

export function PanelArtwork(props: { state: PanelState }) {
  const { variant, size, icon, phase } = props.state
  const transforms = {
    slider: move(panelModel.slider, (size - 2) / (panelSizes.length - 1)),
    switch: move(panelModel.switch, icon ? 0 : -1),
    key: undefined,
  }

  return (
    <div data-panel-art='' aria-hidden='true'>
      <img src={images[`./${nl11.body}`]} width={width} height={height} alt='' fetchPriority='high' draggable={false} />
      <svg viewBox={`0 0 ${width} ${height}`}>
        <g transform={panelTransforms.screen} fill='white' stroke='none' fontFamily='Geist Variable,Arial,sans-serif'>
          <rect x={-241} y={-57} width={18} height={18} rx={3} fill='#ff652b' />
          <text x={-205} y={6} fontSize={65} fontWeight={540} letterSpacing={-2} data-read='style'>
            {phase === 'idle' ? styleLabels[variant] : status[phase]}
          </text>
          <text
            x={240}
            y={4}
            fontSize={40}
            fill='#cdcdcf'
            textAnchor='end'
            fontFamily='Geist Mono Variable,monospace'
            data-read='size'
          >
            {sizeLabels[size]}
          </text>
          <g stroke='#bbbbbe' strokeWidth={4} strokeLinecap='butt'>
            {scale}
          </g>
          <path
            data-mark=''
            stroke='#ff652b'
            strokeWidth={10}
            d='M0 32v37'
            style={{ transform: `translateX(${variant * 96 - 240}px)` }}
          />
        </g>
        <g transform={panelTransforms.dial}>
          <g data-part='dial' style={{ transform: `rotate(${variant * 54 - 135}deg)` }}>
            <path stroke='#ff5c1b' strokeLinecap='round' strokeWidth={9} d='M0 -88V-59' />
          </g>
        </g>
        <g transform={panelTransforms.track}>
          <rect
            data-track=''
            x={-82}
            y={-36}
            width={164}
            height={72}
            rx={11}
            fill='#333'
            stroke='none'
            style={{ opacity: icon ? 0 : 1 }}
          />
        </g>
        {(['slider', 'switch', 'key'] as const).map((name) => {
          const [x, y, w, h] = parts[name]

          return (
            <image
              key={name}
              data-part={name}
              x={x}
              y={y}
              width={w}
              height={h}
              href={images[`./${nl11.parts[name]}`]}
              style={{ transform: transforms[name] }}
            />
          )
        })}
        <circle data-illuminate='' cx={led[0]} cy={led[1]} r={8.5} fill='#ff4c00' stroke='none' />
      </svg>
    </div>
  )
}
