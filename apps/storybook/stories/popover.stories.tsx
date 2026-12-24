import { Button } from '@detent/ui/components/button'
import { Input } from '@detent/ui/components/input'
import { Label } from '@detent/ui/components/label'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@detent/ui/components/popover'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Anchor short, interactive content to a control. Open near the edge of a small viewport to check placement.',
      },
    },
  },
  title: 'Overlays/Popover',
})

export const Positioned = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '4', paddingBlock: '16', flexWrap: 'wrap' })}>
      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
        <Popover key={side}>
          <PopoverTrigger render={<Button variant='outline' />}>Open {side} popover</PopoverTrigger>
          <PopoverContent
            side={side}
            align='start'
            collisionPadding={12}
            className={css({ maxWidth: '[calc(100vw - 24px)]' })}
          >
            <PopoverHeader>
              <PopoverTitle>Local dimensions</PopoverTitle>
              <PopoverDescription>Positioned at the {side}; edges can flip to stay visible.</PopoverDescription>
            </PopoverHeader>
            <Label htmlFor={`popover-${side}`}>Width</Label>
            <Input id={`popover-${side}`} type='number' defaultValue={320} />
          </PopoverContent>
        </Popover>
      ))}
    </div>
  ),
})
