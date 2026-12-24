import { ScrollArea, ScrollBar } from '@detent/ui/components/scroll-area'
import { css } from '@detent/ui/css'
import { createRange } from '@detent/utils'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: { description: { component: 'Both scroll axes are contained. Tab to the viewport and try the arrow keys.' } },
  },
  title: 'Data/Scroll area',
})

export const BothAxes = meta.story({
  render: () => (
    <ScrollArea
      className={css({ borderRadius: 'lg', borderWidth: '1px', maxWidth: 'md', width: 'full', height: '64' })}
    >
      <div
        className={css({ width: '[40rem]', padding: '4', '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}
      >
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
