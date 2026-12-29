import './control-panel/nl11.css'

import type { RefObject } from 'react'
import type { PanelControls, PanelLabels, PanelOptions, PanelState } from './control-panel/nl11'

import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { CheckIcon, SaveIcon } from 'lucide-react'
import { useEffect, useEffectEvent, useRef } from 'react'

import { PanelArtwork } from './control-panel/artwork'
import { mountNL11, panelAreas, panelSizes, panelVariants, sizeLabels } from './control-panel/nl11'
import { devices } from './devices'

export { PanelArtwork } from './control-panel/artwork'
export type { PanelControls, PanelLabels, PanelSettings, PanelState } from './control-panel/nl11'
export { initialPanel, panelModel, panelSizes, panelTransforms, panelVariants, sizeLabels } from './control-panel/nl11'

type ControlPanelProps = PanelOptions & {
  title: string
  className?: string
  controlsRef: RefObject<PanelControls | null>
  labels: PanelLabels
  state: PanelState
}

export function ControlPanel(props: ControlPanelProps) {
  const { className, controlsRef, initial, labels, onChange, state, title } = props
  const hostRef = useRef<HTMLFieldSetElement>(null)
  const initialSettingsRef = useRef(initial)
  const emitChange = useEffectEvent(onChange)

  useEffect(() => {
    if (!hostRef.current) return

    const controls = mountNL11(hostRef.current, {
      onChange: (next) => {
        emitChange(next)
      },
      initial: initialSettingsRef.current,
    })
    controlsRef.current = controls

    return () => {
      controlsRef.current = null
      controls.destroy()
    }
  }, [controlsRef])

  return (
    <fieldset
      ref={hostRef}
      data-nl11=''
      data-phase={state.phase}
      className={cn('w-full min-w-0', className)}
      aria-label={`${devices.nl11.code} · ${title}`}
    >
      <PanelArtwork state={state} />
      <input
        type='range'
        data-hw='dial'
        min={0}
        max={panelVariants.length - 1}
        step={1}
        defaultValue={state.variant}
        style={panelAreas.dial}
        aria-valuetext={labels.styles[state.variant]}
        aria-label={labels.dial}
        title={labels.dial}
      />
      <input
        type='range'
        data-hw='slider'
        min={0}
        max={panelSizes.length - 1}
        step={1}
        defaultValue={state.size}
        style={panelAreas.slider}
        aria-valuetext={sizeLabels[state.size]}
        aria-label={labels.slider}
        title={labels.slider}
      />
      <button
        type='button'
        role='switch'
        data-hw='switch'
        style={panelAreas.switch}
        aria-checked={state.icon}
        aria-label={labels.switch}
        title={labels.switch}
      />
      <button
        type='button'
        data-hw='key'
        style={panelAreas.key}
        aria-disabled={state.phase !== 'idle'}
        aria-label={labels.key}
        title={labels.key}
      />
    </fieldset>
  )
}

type PanelButtonProps = {
  state: PanelState
  controlsRef: RefObject<PanelControls | null>
  save: string
  busy: string
  done: string
}

export function PanelButton(props: PanelButtonProps) {
  const { state, controlsRef, save, busy, done } = props
  const { icon, phase, variant, size } = state
  const testing = phase === 'busy'

  return (
    <Button
      variant={panelVariants[variant]}
      size={panelSizes[size]}
      aria-busy={testing}
      aria-live='polite'
      aria-disabled={phase !== 'idle'}
      onClick={() => controlsRef.current?.test()}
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
