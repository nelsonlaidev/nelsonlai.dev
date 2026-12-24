import type { PanelControls, PanelLabels } from '@detent/ui/components/control-panel'

import { Button } from '@detent/ui/components/button'
import { ControlPanel, initialPanel, PanelButton } from '@detent/ui/components/control-panel'
import { css } from '@detent/ui/css'
import { RotateCcwIcon } from 'lucide-react'
import { useRef, useState } from 'react'

const labels: PanelLabels = {
  dial: 'Button style',
  slider: 'Size',
  key: 'Test button',
  switch: 'Show icon',
  styles: ['Primary', 'Secondary', 'Outline', 'Ghost', 'Destructive', 'Link'],
}

export function ControlPanelDemo() {
  const controlsRef = useRef<PanelControls>(null)
  const [state, setState] = useState(initialPanel)

  return (
    <div
      className={css({
        display: 'grid',
        gap: '5',
        alignItems: 'center',
        md: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
      })}
    >
      <ControlPanel state={state} controlsRef={controlsRef} labels={labels} title='Control panel' onChange={setState} />
      <div
        className={css({
          display: 'flex',
          gap: '3',
          alignItems: 'center',
          justifyContent: 'center',
          borderColor: 'border',
          borderRadius: '2xl',
          borderWidth: '1px',
          minHeight: '32',
          backgroundColor: 'card',
        })}
      >
        <PanelButton state={state} controlsRef={controlsRef} save='Save changes' busy='Loading' done='Done' />
        <Button size='icon' variant='ghost' aria-label='Reset' onClick={() => controlsRef.current?.reset()}>
          <RotateCcwIcon aria-hidden='true' />
        </Button>
      </div>
    </div>
  )
}
