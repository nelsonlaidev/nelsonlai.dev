import { Label } from '@detent/ui/components/label'
import { Switch } from '@detent/ui/components/switch'
import { css } from '@detent/ui/css'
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
    <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '5' } })}>
      {(['sm', 'default'] as const).map((size) => (
        <div key={size} className={css({ display: 'flex', gap: '3', alignItems: 'center' })}>
          <Switch id={`switch-${size}`} size={size} />
          <Label htmlFor={`switch-${size}`}>{size} size</Label>
        </div>
      ))}
      <div className={css({ display: 'flex', gap: '3', alignItems: 'center' })}>
        <Switch id='switch-disabled' disabled defaultChecked />
        <Label htmlFor='switch-disabled'>Disabled and checked</Label>
      </div>
      <div className={css({ display: 'flex', gap: '3', alignItems: 'center' })}>
        <Switch id='switch-invalid' aria-invalid='true' />
        <Label htmlFor='switch-invalid'>Invalid</Label>
      </div>
    </div>
  ),
})

function ControlledSwitch() {
  const [checked, setChecked] = useState(false)

  return (
    <div className={css({ display: 'flex', gap: '3', alignItems: 'center' })}>
      <Switch id='switch-controlled' checked={checked} onCheckedChange={setChecked} />
      <Label htmlFor='switch-controlled'>Local preference: {checked ? 'on' : 'off'}</Label>
    </div>
  )
}

export const Controlled = meta.story({
  render: () => <ControlledSwitch />,
})
