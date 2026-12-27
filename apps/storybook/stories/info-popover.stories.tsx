import { InfoPopover } from '@nelsonlaidev/ui/components/info-popover'
import { InfoIcon } from 'lucide-react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: { docs: { description: { component: 'Use for a short explanation that also opens on tap.' } } },
  title: 'Overlays/Info popover',
})

export const Explanation = meta.story({
  render: () => (
    <div className='flex items-center gap-2 py-12'>
      <span>Storage usage</span>
      <InfoPopover
        label='About storage usage'
        content='Includes local example assets. No account or storage API is contacted.'
      >
        <InfoIcon aria-hidden='true' className='size-5' />
      </InfoPopover>
    </div>
  ),
})
