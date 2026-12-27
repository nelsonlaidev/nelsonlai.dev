import { NativeSelect } from '@nelsonlaidev/ui/components/native-select'
import { ListFilterIcon } from 'lucide-react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  title: 'Forms/Native select',
  component: NativeSelect,
  args: {
    'aria-label': 'Sort projects',
    children: (
      <>
        <option value='newest'>Newest first</option>
        <option value='oldest'>Oldest first</option>
        <option value='title'>Project name</option>
      </>
    ),
  },
})

export const Default = meta.story()
export const WithIcon = meta.story({ args: { startIcon: <ListFilterIcon aria-hidden='true' /> } })
export const Disabled = meta.story({ args: { disabled: true } })
export const Invalid = meta.story({ args: { 'aria-invalid': true } })
