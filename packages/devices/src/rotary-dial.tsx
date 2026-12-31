import { useReducedMotion } from '@nelsonlaidev/devices/use-reduced-motion'
import { useRef } from 'react'

// Each dial decides whether to wrap or stop at the ends of its range.
export function dialIndexForKey(key: string, index: number, count: number) {
  if (key === 'ArrowLeft' || key === 'ArrowDown') return index - 1
  if (key === 'ArrowRight' || key === 'ArrowUp') return index + 1
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return null
}

type Drag = {
  id: number
  x: number
  y: number
  cx: number
  cy: number
  angle: number
  rotation: number
  circular: boolean
  startIndex: number
  step: number
  moved: boolean
  lastDelta: number
  stepChange: number
  lastMoveAt: number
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
      className='z-2 cursor-grab touch-none rounded-full active:cursor-grabbing'
      style={style}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || dragRef.current) return
        e.currentTarget.setPointerCapture(e.pointerId)
        const rect = e.currentTarget.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        dragRef.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          cx,
          cy,
          startIndex: active,
          angle: Math.atan2(e.clientY - cy, e.clientX - cx),
          rotation: 0,
          circular: Math.hypot(e.clientX - cx, e.clientY - cy) > rect.width * (receiver ? 0.27 : 0.26),
          step: 0,
          moved: false,
          lastDelta: 0,
          stepChange: 0,
          lastMoveAt: 0,
        }
      }}
      onPointerMove={(e) => {
        const drag = dragRef.current
        if (!drag || drag.id !== e.pointerId) return
        const dx = e.clientX - drag.x
        const dy = drag.y - e.clientY
        const distance = Math.hypot(dx, dy)
        if (!drag.moved && !receiver && distance < 6) return

        const angle = Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx)
        // Take the shorter arc when the pointer crosses the ±π boundary.
        const arc = angle - drag.angle
        drag.rotation += Math.atan2(Math.sin(arc), Math.cos(arc))
        drag.angle = angle

        if (receiver && !drag.moved && distance <= 5) return

        const width = receiver ? e.currentTarget.offsetWidth : e.currentTarget.clientWidth
        const dragWidth = Math.max(width * travel, minimum)
        const delta = drag.circular ? drag.rotation / angleStep : (dx + dy) / dragWidth
        drag.stepChange = drag.moved ? delta - drag.lastDelta : 0
        drag.moved = true
        drag.lastMoveAt = e.timeStamp
        drag.lastDelta = delta

        const step = Math.round(delta)
        if (step === drag.step) return
        drag.step = step
        choose(drag.startIndex + step)
      }}
      onLostPointerCapture={(e) => {
        if (e.pointerId === dragRef.current?.id) dragRef.current = null
      }}
      onPointerUp={(e) => {
        const drag = dragRef.current
        if (!drag || drag.id !== e.pointerId) return
        dragRef.current = null
        if (!drag.moved) {
          choose(active + 1)
          return
        }

        // A quick release can carry the dial one more step.
        if (
          !receiver &&
          !reduced &&
          e.timeStamp - drag.lastMoveAt < 80 &&
          Math.abs(drag.stepChange) > 0.16 &&
          Math.abs(drag.lastDelta - drag.step) > 0.26
        ) {
          const next = Math.round(drag.lastDelta + drag.stepChange * 0.65)
          if (Math.abs(next - drag.step) === 1) choose(drag.startIndex + next)
        }
      }}
      onClick={(e) => {
        if (!receiver && e.detail === 0) choose(active + 1)
      }}
      onKeyDown={(e) => {
        const next = dialIndexForKey(e.key, active, count)
        if (next !== null) {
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
