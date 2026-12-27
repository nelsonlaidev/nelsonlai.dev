import { Input } from '@nelsonlaidev/ui/components/input'
import { Label } from '@nelsonlaidev/ui/components/label'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: { docs: { description: { component: 'Press the label to move focus to the associated control.' } } },
  title: 'Forms/Label',
})

export const AssociatedControl = meta.story({
  render: () => (
    <div className='max-w-sm space-y-2'>
      <Label htmlFor='label-name'>Display name</Label>
      <Input id='label-name' placeholder='Enter a display name' />
    </div>
  ),
})
