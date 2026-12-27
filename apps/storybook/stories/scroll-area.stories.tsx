import { ScrollArea, ScrollBar } from '@nelsonlaidev/ui/components/scroll-area'
import { createRange } from '@nelsonlaidev/utils'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: { description: { component: 'Both scroll axes are contained. Tab to the viewport and try the arrow keys.' } },
  },
  title: 'Data/Scroll area',
})

export const BothAxes = meta.story({
  render: () => (
    <ScrollArea className='h-64 w-full max-w-md rounded-lg border'>
      <div className='w-160 space-y-4 p-4'>
        {createRange(15).map((index) => (
          <p key={index}>
            Row {index + 1} — This intentionally wide text demonstrates horizontal and vertical overflow.
          </p>
        ))}
      </div>
      <ScrollBar orientation='horizontal' />
    </ScrollArea>
  ),
})
