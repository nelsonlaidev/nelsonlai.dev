import { css } from '@detent/ui/css'
import { useRef } from 'react'

import { useReducedMotion } from '@/hooks/use-reduced-motion'

type Drag = {
  id: number
  x: number
  y: number
  cx: number
  cy: number
  angle: number
  distance: number
  circle: boolean
  start: number
  step: number
  moved: boolean
  last: number
  speed: number
  stamp: number
}

type RotaryDialProps = {
  receiver?: boolean
  label: string
  active: number
  count: number
  value: string
  style: React.CSSProperties
  choose: (index: number) => void
  play: () => void
  angleStep: number
  travel: number
  minimum: number
  children?: React.ReactNode
}

export function RotaryDial(props: RotaryDialProps) {
  const {
    receiver = false,
    label,
    active,
    count,
    value,
    style,
    choose: onChoose,
    play,
    angleStep,
    travel,
    minimum,
    children,
  } = props
  const dragRef = useRef<Drag | null>(null)
  const reduced = useReducedMotion()
  const first = receiver ? 0 : 1

  function choose(next: number) {
    onChoose(receiver ? Math.max(0, Math.min(count - 1, next)) : next)
  }

  return (
    <div
      // A native linear range input cannot follow the rotary pointer arc.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='slider'
      tabIndex={0}
      aria-label={label}
      title={label}
      aria-valuemin={first}
      aria-valuemax={first + count - 1}
      aria-valuenow={first + active}
      aria-valuetext={value}
      className={css({
        cursor: 'grab',
        zIndex: '[2]',
        borderRadius: 'full',
        touchAction: 'none',
        _active: { cursor: 'grabbing' },
      })}
      style={style}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || dragRef.current) return
        e.currentTarget.setPointerCapture(e.pointerId)
        const r = e.currentTarget.getBoundingClientRect()
        const cx = r.left + r.width / 2,
          cy = r.top + r.height / 2
        dragRef.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          cx,
          cy,
          start: active,
          angle: Math.atan2(e.clientY - cy, e.clientX - cx),
          distance: 0,
          circle: Math.hypot(e.clientX - cx, e.clientY - cy) > r.width * (receiver ? 0.27 : 0.26),
          step: 0,
          moved: false,
          last: 0,
          speed: 0,
          stamp: 0,
        }
      }}
      onPointerMove={(e) => {
        const p = dragRef.current
        if (!p || p.id !== e.pointerId) return
        const dx = e.clientX - p.x,
          dy = p.y - e.clientY
        const distance = Math.hypot(dx, dy)
        if (!p.moved && !receiver && distance < 6) return

        const angle = Math.atan2(e.clientY - p.cy, e.clientX - p.cx)
        p.distance += Math.atan2(Math.sin(angle - p.angle), Math.cos(angle - p.angle))
        p.angle = angle

        if (receiver && !p.moved && distance <= 5) return

        const width = receiver ? e.currentTarget.offsetWidth : e.currentTarget.clientWidth
        const dragWidth = Math.max(width * travel, minimum)
        const delta = p.circle ? p.distance / angleStep : (dx + dy) / dragWidth
        p.speed = p.moved ? delta - p.last : 0
        p.moved = true
        p.stamp = e.timeStamp
        p.last = delta
        if (Math.round(delta) !== p.step) {
          p.step = Math.round(delta)
          const next = p.start + p.step
          choose(next)
        }
      }}
      onLostPointerCapture={(e) => {
        if (e.pointerId === dragRef.current?.id) dragRef.current = null
      }}
      onPointerUp={(e) => {
        const p = dragRef.current
        if (!p || p.id !== e.pointerId) return
        dragRef.current = null
        if (!p.moved) choose(active + 1)
        else if (
          !receiver &&
          !reduced &&
          e.timeStamp - p.stamp < 80 &&
          Math.abs(p.speed) > 0.16 &&
          Math.abs(p.last - p.step) > 0.26
        ) {
          const next = Math.round(p.last + p.speed * 0.65)
          if (Math.abs(next - p.step) === 1) choose(p.start + next)
        }
      }}
      onClick={(e) => {
        if (!receiver && e.detail === 0) choose(active + 1)
      }}
      onKeyDown={(e) => {
        const steps: Record<string, number> = {
          ArrowLeft: active - 1,
          ArrowDown: active - 1,
          ArrowRight: active + 1,
          ArrowUp: active + 1,
          Home: 0,
          End: count - 1,
        }
        const next = steps[e.key]
        if (next !== undefined) {
          e.preventDefault()
          choose(next)
        }
        if (e.key === 'Enter' || (receiver && e.key === ' ')) {
          e.preventDefault()
          if (!receiver || !e.repeat) play()
        }

        if (!receiver && e.key === ' ') e.preventDefault()
      }}
      onKeyUp={(e) => {
        if (!receiver && e.key === ' ') choose(active + 1)
      }}
    >
      {children}
    </div>
  )
}
