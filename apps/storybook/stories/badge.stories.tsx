import { Badge } from '@detent/ui/components/badge'
import { css } from '@detent/ui/css'
import { CheckIcon } from 'lucide-react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: { component: 'Keep status labels short. Pair a destructive state with an explicit word or icon.' },
    },
  },
  title: 'Essentials/Badge',
  component: Badge,
  argTypes: {
    variant: { control: 'select', options: ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] },
    children: { control: 'text' },
  },
  args: { children: 'Published', variant: 'secondary' },
})

export const Playground = meta.story({})

export const Variants = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '3', flexWrap: 'wrap' })}>
      {(['default', 'secondary', 'destructive', 'outline', 'ghost', 'link'] as const).map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
})

export const Composition = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '3', flexWrap: 'wrap' })}>
      <Badge>
        <CheckIcon aria-hidden='true' data-icon='inline-start' />
        Published
      </Badge>
      <Badge render={<a href='#badge-destination' />} variant='outline'>
        Local link
      </Badge>
      <Badge aria-invalid='true'>Invalid</Badge>
    </div>
  ),
})
