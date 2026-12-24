import { Button } from '@detent/ui/components/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@detent/ui/components/tooltip'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'Use an accessible trigger name even when the hint is hidden. Try focus as well as hover.',
      },
    },
  },
  title: 'Overlays/Tooltip',
})

export const Positions = meta.story({
  render: () => (
    <TooltipProvider>
      <div className={css({ display: 'flex', gap: '4', paddingBlock: '12', flexWrap: 'wrap' })}>
        {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger render={<Button variant='outline' />}>{side} hint</TooltipTrigger>
            <TooltipContent side={side}>A useful {side} hint</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  ),
})

export const LongText = meta.story({
  render: () => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button />}>Focus for details</TooltipTrigger>
        <TooltipContent className={css({ maxWidth: '64' })}>
          A longer explanation wraps naturally. It supplements this control and does not contain links, buttons, or
          other focusable content.
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
})
