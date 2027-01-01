import './nl11.css'

import type { PanelLabels, PanelSettings, PanelState } from './nl11'

import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { CheckIcon, SaveIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { PanelArtwork } from './artwork'
import { initialPanel, panelAreas, panelModel, panelSizes, panelVariants, sizeLabels, sliderIndex } from './nl11'

export { PanelArtwork } from './artwork'
export type { PanelLabels, PanelSettings, PanelState } from './nl11'
export { initialPanel, panelModel, panelSizes, panelTransforms, panelVariants, sizeLabels } from './nl11'

export function useControlPanel(initial?: PanelSettings | null) {
  const [state, setState] = useState<PanelState>(() => ({ ...initialPanel, ...initial }))

  useEffect(() => {
    if (state.phase === 'idle') return
    const busy = state.phase === 'busy'
    const timer = setTimeout(
      () => {
        setState({ ...state, phase: busy ? 'done' : 'idle' })
      },
      busy ? 530 : 1050,
    )
    return () => {
      clearTimeout(timer)
    }
  }, [state])

  function onChange(next: Partial<PanelSettings>) {
    setState({ ...state, ...next, phase: 'idle' })
  }

  function onTest() {
    if (state.phase === 'idle') setState({ ...state, phase: 'busy' })
  }

  return { state, onChange, onTest }
}

type ControlPanelProps = {
  title: string
  className?: string
  labels: PanelLabels
  state: PanelState
  onChange: (next: Partial<PanelSettings>) => void
  onTest: () => void
}

type Drag = {
  id: number
  x: number
  y: number
  start: number
  axis?: 'x' | 'y'
}

// Firefox otherwise seeks the native range as well as the projected rail.
function preventNativeSeek(node: HTMLInputElement | null) {
  if (!node) return
  const events = new AbortController()
  node.addEventListener(
    'touchstart',
    (event) => {
      event.preventDefault()
    },
    { passive: false, signal: events.signal },
  )
  return () => {
    events.abort()
  }
}

function PanelRange(props: {
  name: 'variant' | 'size'
  value: number
  label: string
  text: string
  onChange: ControlPanelProps['onChange']
}) {
  const { name, value, label, text, onChange } = props
  const dragRef = useRef<Drag | null>(null)
  const dial = name === 'variant'
  const hardware = dial ? 'dial' : 'slider'
  const max = (dial ? panelVariants : panelSizes).length - 1

  function update(next: number) {
    const index = Math.min(max, Math.max(0, Math.round(next)))
    if (index !== value) onChange({ [name]: index })
  }

  function move(event: React.PointerEvent<HTMLInputElement>) {
    const start = dragRef.current
    if (start?.id !== event.pointerId) return
    const rect = event.currentTarget.parentElement?.getBoundingClientRect()
    if (!rect) return

    if (!dial) {
      update(sliderIndex(rect, event.clientX, event.clientY))
      return
    }

    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (!start.axis && Math.hypot(dx, dy) <= 3) return

    const x = (dx * panelModel.size[0]) / rect.width
    const y = (dy * panelModel.size[1]) / rect.height
    start.axis ??= Math.abs(x) > Math.abs(y) ? 'x' : 'y'
    update(start.start + (start.axis === 'x' ? x : -y) / 80)
  }

  function release(event: React.PointerEvent<HTMLInputElement>) {
    if (dragRef.current?.id === event.pointerId) dragRef.current = null
  }

  return (
    <input
      type='range'
      data-hw={hardware}
      min={0}
      max={max}
      step={1}
      value={value}
      style={panelAreas[hardware]}
      aria-valuetext={text}
      aria-label={label}
      title={label}
      ref={preventNativeSeek}
      onChange={(event) => {
        update(event.currentTarget.valueAsNumber)
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || dragRef.current) return
        event.preventDefault()
        event.currentTarget.focus({ preventScroll: true })
        event.currentTarget.setPointerCapture(event.pointerId)
        dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, start: value }
        move(event)
      }}
      onPointerMove={move}
      onPointerUp={(event) => {
        const start = dragRef.current
        if (start?.id !== event.pointerId) return
        move(event)
        if (dial && !start.axis) update((start.start + 1) % panelVariants.length)
        release(event)
      }}
      onPointerCancel={release}
      onLostPointerCapture={release}
    />
  )
}

export function ControlPanel(props: ControlPanelProps) {
  const { className, labels, onChange, onTest, state, title } = props

  return (
    <fieldset data-nl11='' data-phase={state.phase} className={cn('w-full min-w-0', className)} aria-label={title}>
      <PanelArtwork state={state} />
      <PanelRange
        name='variant'
        value={state.variant}
        label={labels.dial}
        text={labels.styles[state.variant]}
        onChange={onChange}
      />
      <PanelRange
        name='size'
        value={state.size}
        label={labels.slider}
        text={sizeLabels[state.size]}
        onChange={onChange}
      />
      <button
        type='button'
        role='switch'
        data-hw='switch'
        style={panelAreas.switch}
        aria-checked={state.icon}
        aria-label={labels.switch}
        title={labels.switch}
        onClick={() => {
          onChange({ icon: !state.icon })
        }}
      />
      <button
        type='button'
        data-hw='key'
        style={panelAreas.key}
        aria-disabled={state.phase !== 'idle'}
        aria-label={labels.key}
        title={labels.key}
        onClick={onTest}
      />
    </fieldset>
  )
}

type PanelButtonProps = {
  state: PanelState
  onTest: () => void
  save: string
  busy: string
  done: string
}

export function PanelButton(props: PanelButtonProps) {
  const { state, onTest, save, busy, done } = props
  const { icon, phase, variant, size } = state
  const testing = phase === 'busy'

  return (
    <Button
      variant={panelVariants[variant]}
      size={panelSizes[size]}
      aria-busy={testing}
      aria-live='polite'
      aria-disabled={phase !== 'idle'}
      onClick={onTest}
    >
      {testing && <Spinner aria-hidden />}
      {phase === 'done' && <CheckIcon aria-hidden />}
      {phase === 'idle' && icon && <SaveIcon aria-hidden />}
      {testing && busy}
      {phase === 'done' && done}
      {phase === 'idle' && save}
    </Button>
  )
}
