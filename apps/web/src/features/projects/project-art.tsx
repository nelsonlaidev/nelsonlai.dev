import './project-art.css'

import type { ProjectArtwork } from './types'

import { cn } from '@nelsonlaidev/ui/cn'
import { createRange } from '@nelsonlaidev/utils'
import {
  BookOpenIcon,
  BoxesIcon,
  GlobeIcon,
  HeadphonesIcon,
  LayersIcon,
  LinkIcon,
  RadarIcon,
  SquareTerminalIcon,
} from 'lucide-react'
import { useState } from 'react'
import srcSets from 'virtual:home-artwork'

import model from './model.json'

const icons = {
  radar: RadarIcon,
  headphones: HeadphonesIcon,
  link: LinkIcon,
  terminal: SquareTerminalIcon,
  book: BookOpenIcon,
  boxes: BoxesIcon,
  globe: GlobeIcon,
  layers: LayersIcon,
} satisfies Record<ProjectArtwork['icon'], typeof LayersIcon>

// The navigation and sharing cover is independent of the three featured slots.
export const projectCover: ProjectArtwork = { model: 'scoutly-clear', icon: 'radar' }

export function ProjectIcon(props: { icon: ProjectArtwork['icon'] }) {
  const Icon = icons[props.icon]
  return <Icon size={24} aria-hidden='true' />
}

export function KeycapPrint(props: { icon: ProjectArtwork['icon'] }) {
  const [[x = 0, y = 0] = [], [a = 0, b = 0] = [], [c = 0, d = 0] = []] = model.keycap
  return (
    <svg width='1100' height='740' viewBox='0 0 1100 740' xmlns='http://www.w3.org/2000/svg'>
      <g transform={`matrix(${[a - x, b - y, c - x, d - y, x, y].join(' ')}) translate(-12 -12)`} color='#f4f2e9'>
        <ProjectIcon aria-hidden='true' icon={props.icon} />
      </g>
    </svg>
  )
}

export function RadarPrint() {
  const [[x = 0, y = 0] = [], [a = 0, b = 0] = [], [c = 0, d = 0] = []] = model.basis
  return (
    <svg width='1100' height='740' viewBox='0 0 1100 740' xmlns='http://www.w3.org/2000/svg'>
      <g transform={`matrix(${[a - x, b - y, x - c, y - d, x, y].join(' ')})`}>
        <g data-sweep='' transform='rotate(39.53)'>
          {createRange(30).map((i) => (
            <path
              key={i}
              transform={`rotate(${-i * 0.96})`}
              d='M0 0 L0 -1.34 L.024 -1.34Z'
              className='fill-orange'
              opacity={0.96 - i * 0.027}
            />
          ))}
          <path d='M0 0V-1.34' stroke='#ffad69' strokeWidth='.016' />
        </g>
        {model.points.map(([dx = 0, dy = 0]) => (
          <circle
            key={`${dx},${dy}`}
            data-ping=''
            fill='none'
            cx={dx}
            cy={-dy}
            r='.097'
            style={{ animationDelay: `${(((Math.atan2(dx, dy) - 0.69) / (Math.PI * 2) + 1) % 1) * 2.4}s` }}
          />
        ))}
      </g>
    </svg>
  )
}

export function ProjectArt(props: {
  project: ProjectArtwork
  className?: string
  loading?: 'lazy' | 'eager'
  sizes?: string
}) {
  const { project, className, loading, sizes } = props
  const file = project.model
  const src = `/images/devices/${file}.webp`
  const [failed, setFailed] = useState<string>()

  if (failed === file) {
    return (
      <div
        aria-hidden='true'
        className={cn('grid aspect-1100/740 place-items-center text-muted-foreground', className)}
      >
        <ProjectIcon aria-hidden='true' icon={project.icon} />
      </div>
    )
  }

  return (
    <div
      aria-hidden='true'
      data-project-model=''
      className={cn(
        'pointer-events-none relative aspect-1100/740 w-full [&>svg]:absolute [&>svg]:inset-0 [&>svg]:size-full [&>svg]:overflow-visible [&>svg]:[stroke-linecap:round] [&>svg]:[stroke-linejoin:round]',
        className,
      )}
    >
      <img
        ref={(image) => {
          // A server-rendered image can fail before React attaches the error handler.
          if (image?.complete && !image.naturalWidth) setFailed(file)
        }}
        loading={loading}
        decoding='async'
        onError={() => {
          setFailed(file)
        }}
        width='1100'
        height='740'
        className='size-full'
        sizes={sizes}
        srcSet={sizes ? srcSets[src] : undefined}
        src={src}
        alt=''
      />
      {file === 'scoutly-clear' && <RadarPrint />}
      {file === 'uprest' && (
        <svg viewBox='0 0 1100 740'>
          <polyline data-signal='' fill='none' pathLength='100' points={model.cable.join(' ')} />
        </svg>
      )}
      {file === 'links' &&
        createRange(3).map((i) => (
          <span
            key={i}
            data-press=''
            style={{
              animationDelay: `${i * 0.325}s`,
              '--frame': `url(/images/devices/links-${i}.webp)`,
            }}
          />
        ))}
      {file === 'keycap' && <KeycapPrint icon={project.icon} />}
    </div>
  )
}
