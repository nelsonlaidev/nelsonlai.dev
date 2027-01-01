import type { PanelLabels } from '@nelsonlaidev/devices/nl11'

import { ControlPanel, initialPanel, PanelButton, useControlPanel } from '@nelsonlaidev/devices/nl11'
import { Button } from '@nelsonlaidev/ui/components/button'
import { RotateCcwIcon } from 'lucide-react'

const labels: PanelLabels = {
  dial: 'Button style',
  slider: 'Size',
  key: 'Test button',
  switch: 'Show icon',
  styles: ['Primary', 'Secondary', 'Outline', 'Ghost', 'Destructive', 'Link'],
}

export function ButtonPlayground() {
  const { state, onChange, onTest } = useControlPanel()

  return (
    <div className='mx-auto grid max-w-lg justify-items-center gap-4 sm:w-[87%]'>
      <ControlPanel state={state} onTest={onTest} labels={labels} title='Control panel' onChange={onChange} />
      <div className='relative flex min-h-12 w-[94%] items-center justify-center'>
        <PanelButton state={state} onTest={onTest} save='Try button' busy='Loading' done='Done' />
        <Button
          size='icon'
          variant='ghost'
          className='absolute right-0'
          aria-label='Reset'
          onClick={() => {
            onChange(initialPanel)
          }}
        >
          <RotateCcwIcon aria-hidden='true' />
        </Button>
      </div>
    </div>
  )
}
