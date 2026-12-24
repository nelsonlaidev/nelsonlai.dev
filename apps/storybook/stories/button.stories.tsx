import { Button } from '@detent/ui/components/button'
import { Spinner } from '@detent/ui/components/spinner'
import { css } from '@detent/ui/css'
import { ArrowRightIcon, PlusIcon } from 'lucide-react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Reserve the solid key for the main action. Use an outline for its neighbor and a ghost for tools. Keep the same target while the action is pending.',
      },
    },
  },
  title: 'Essentials/Button',
  component: Button,
  argTypes: {
    variant: { control: 'select', options: ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] },
    size: { control: 'inline-radio', options: ['xs', 'sm', 'default', 'lg'] },
    children: { control: 'text' },
  },
  args: { children: 'Save changes', variant: 'default', size: 'default', disabled: false },
})

export const Playground = meta.story({})

export const Variants = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '3', flexWrap: 'wrap' })}>
      {(['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] as const).map((variant) => (
        <Button key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
})

export const Sizes = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '3', alignItems: 'center', flexWrap: 'wrap' })}>
      {(['xs', 'sm', 'default', 'lg'] as const).map((size) => (
        <Button key={size} size={size}>
          {size}
        </Button>
      ))}
      {(['icon-xs', 'icon-sm', 'icon', 'icon-lg'] as const).map((size) => (
        <Button key={size} size={size} aria-label={`Add item (${size})`}>
          <PlusIcon aria-hidden='true' />
        </Button>
      ))}
    </div>
  ),
})

export const StatesAndComposition = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '3', alignItems: 'center', flexWrap: 'wrap' })}>
      <Button disabled>Disabled</Button>
      <Button disabled aria-busy='true'>
        <Spinner aria-hidden='true' data-icon='inline-start' />
        Saving locally
      </Button>
      <Button>
        <PlusIcon aria-hidden='true' data-icon='inline-start' />
        Add item
      </Button>
      <Button nativeButton={false} render={<a href='#local-destination' />}>
        Local link
        <ArrowRightIcon aria-hidden='true' data-icon='inline-end' />
      </Button>
      <Button variant='outline' size='lg'>
        Outline action
        <ArrowRightIcon aria-hidden='true' data-icon='inline-end' />
      </Button>
    </div>
  ),
})
