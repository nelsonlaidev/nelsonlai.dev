import { InfoPopover } from '@detent/ui/components/info-popover'
import { css } from '@detent/ui/css'
import { InfoIcon } from 'lucide-react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: { docs: { description: { component: 'Use for a short explanation that also opens on tap.' } } },
  title: 'Overlays/Info popover',
})

export const Explanation = meta.story({
  render: () => (
    <div className={css({ display: 'flex', gap: '2', alignItems: 'center', paddingBlock: '12' })}>
      <span>Storage usage</span>
      <InfoPopover
        label='About storage usage'
        content='Includes local example assets. No account or storage API is contacted.'
      >
        <InfoIcon aria-hidden='true' className={css({ boxSize: '5' })} />
      </InfoPopover>
    </div>
  ),
})
