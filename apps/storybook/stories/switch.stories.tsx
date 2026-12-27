import { Label } from '@nelsonlaidev/ui/components/label'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { useState } from 'react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'A setting takes effect immediately. The moving thumb signals state even without color.',
      },
    },
  },
  title: 'Forms/Switch',
  component: Switch,
  argTypes: { size: { control: 'radio', options: ['sm', 'default'] } },
  args: { size: 'default', disabled: false, 'aria-label': 'Show timestamps' },
})

export const Playground = meta.story({})

export const SizesAndStates = meta.story({
  render: () => (
    <div className='space-y-5'>
      {(['sm', 'default'] as const).map((size) => (
        <div key={size} className='flex items-center gap-3'>
          <Switch id={`switch-${size}`} size={size} />
          <Label htmlFor={`switch-${size}`}>{size} size</Label>
        </div>
      ))}
      <div className='flex items-center gap-3'>
        <Switch id='switch-disabled' disabled defaultChecked />
        <Label htmlFor='switch-disabled'>Disabled and checked</Label>
      </div>
      <div className='flex items-center gap-3'>
        <Switch id='switch-invalid' aria-invalid='true' />
        <Label htmlFor='switch-invalid'>Invalid</Label>
      </div>
    </div>
  ),
})

function ControlledSwitch() {
  const [checked, setChecked] = useState(false)

  return (
    <div className='flex items-center gap-3'>
      <Switch id='switch-controlled' checked={checked} onCheckedChange={setChecked} />
      <Label htmlFor='switch-controlled'>Local preference: {checked ? 'on' : 'off'}</Label>
    </div>
  )
}

export const Controlled = meta.story({
  render: () => <ControlledSwitch />,
})
