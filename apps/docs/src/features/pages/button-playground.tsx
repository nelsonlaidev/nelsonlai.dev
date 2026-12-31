import type { PanelControls, PanelLabels } from '@nelsonlaidev/devices/nl11'

import { ControlPanel, initialPanel, PanelButton } from '@nelsonlaidev/devices/nl11'
import { Button } from '@nelsonlaidev/ui/components/button'
import { RotateCcwIcon } from 'lucide-react'
import { useRef, useState } from 'react'

const labels: PanelLabels = {
  dial: 'Button style',
  slider: 'Size',
  key: 'Test button',
  switch: 'Show icon',
  styles: ['Primary', 'Secondary', 'Outline', 'Ghost', 'Destructive', 'Link'],
}

export function ButtonPlayground() {
  const controlsRef = useRef<PanelControls>(null)
  const [state, setState] = useState(initialPanel)

  return (
    <div className='mx-auto grid max-w-lg justify-items-center gap-4 sm:w-[87%]'>
      <ControlPanel state={state} controlsRef={controlsRef} labels={labels} title='Control panel' onChange={setState} />
      <div className='relative flex min-h-12 w-[94%] items-center justify-center'>
        <PanelButton state={state} controlsRef={controlsRef} save='Try button' busy='Loading' done='Done' />
        <Button
          size='icon'
          variant='ghost'
          className='absolute right-0'
          aria-label='Reset'
          onClick={() => controlsRef.current?.reset()}
        >
          <RotateCcwIcon aria-hidden='true' />
        </Button>
      </div>
    </div>
  )
}
