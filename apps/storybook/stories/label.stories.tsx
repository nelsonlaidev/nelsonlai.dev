import { Input } from '@detent/ui/components/input'
import { Label } from '@detent/ui/components/label'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: { docs: { description: { component: 'Press the label to move focus to the associated control.' } } },
  title: 'Forms/Label',
})

export const AssociatedControl = meta.story({
  render: () => (
    <div className={css({ maxWidth: 'sm', '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
      <Label htmlFor='label-name'>Display name</Label>
      <Input id='label-name' placeholder='Enter a display name' />
    </div>
  ),
})
