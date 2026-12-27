import type { PanelControls, PanelLabels } from '@nelsonlaidev/ui/components/control-panel'

import { Button } from '@nelsonlaidev/ui/components/button'
import { ControlPanel, initialPanel, PanelButton } from '@nelsonlaidev/ui/components/control-panel'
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
    <div className='grid items-center gap-5 md:grid-cols-2'>
      <ControlPanel state={state} controlsRef={controlsRef} labels={labels} title='Control panel' onChange={setState} />
      <div className='flex min-h-32 items-center justify-center gap-3 rounded-2xl border border-border bg-card'>
        <PanelButton state={state} controlsRef={controlsRef} save='Save changes' busy='Loading' done='Done' />
        <Button size='icon' variant='ghost' aria-label='Reset' onClick={() => controlsRef.current?.reset()}>
          <RotateCcwIcon aria-hidden='true' />
        </Button>
      </div>
    </div>
  )
}
