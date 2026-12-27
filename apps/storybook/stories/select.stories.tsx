import {
  ResponsiveSelect,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@nelsonlaidev/ui/components/select'
import { createRange } from '@nelsonlaidev/utils'
import { useState } from 'react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: { component: 'Use arrow keys or type to find an item. Check long lists in a narrow viewport.' },
    },
  },
  title: 'Forms/Select',
  component: SelectExample,
})

type SelectExampleProps = {
  size?: 'sm' | 'default'
  disabled?: boolean
  invalid?: boolean
  long?: boolean
}

function SelectExample(props: SelectExampleProps) {
  const { size = 'default', disabled = false, invalid = false, long = false } = props
  const [value, setValue] = useState<string | null>(null)

  return (
    <div className='max-w-sm space-y-3'>
      <Select value={value} onValueChange={setValue} disabled={disabled}>
        <SelectTrigger size={size} aria-label='Choose a component' aria-invalid={invalid}>
          <SelectValue placeholder='Choose a component' />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Controls</SelectLabel>
            {(long ? createRange(30).map((index) => `Component ${index + 1}`) : ['Button', 'Input', 'Select']).map(
              (item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ),
            )}
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Unavailable</SelectLabel>
            <SelectItem value='disabled' disabled>
              Disabled item
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <p className='text-sm text-muted-foreground'>Selected: {value ?? 'none'}</p>
    </div>
  )
}

export const Controlled = meta.story()

export const Small = meta.story({ args: { size: 'sm' } })

export const Disabled = meta.story({ args: { disabled: true } })

export const Invalid = meta.story({ args: { invalid: true } })

export const Scrollable = meta.story({ args: { long: true } })

function SortExample(props: { mode?: 'native' | 'custom' }) {
  const [value, setValue] = useState('newest')
  return (
    <ResponsiveSelect
      mode={props.mode}
      aria-label={props.mode ? `Sort projects (${props.mode})` : 'Sort projects'}
      name='order'
      value={value}
      onValueChange={setValue}
      options={[
        { value: 'newest', label: 'Newest first' },
        { value: 'oldest', label: 'Oldest first' },
        { value: 'name', label: 'Project name' },
      ]}
    />
  )
}

export const Responsive = meta.story({ render: () => <SortExample /> })
export const InputMethods = meta.story({
  render: () => (
    <div className='flex flex-wrap gap-6'>
      <div className='grid gap-2 text-sm'>
        Native
        <SortExample mode='native' />
      </div>
      <div className='grid gap-2 text-sm'>
        Custom
        <SortExample mode='custom' />
      </div>
    </div>
  ),
})
