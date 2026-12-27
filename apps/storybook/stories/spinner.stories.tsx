import { Button } from '@nelsonlaidev/ui/components/button'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: { component: 'Name the pending operation or hide the icon when adjacent text provides the status.' },
    },
  },
  title: 'Feedback/Spinner',
  component: Spinner,
  argTypes: { className: { control: 'select', options: ['size-4', 'size-5', 'size-6', 'size-8'] } },
  args: { 'aria-label': 'Saving', className: 'size-5' },
})

export const Playground = meta.story({})

export const LabelsAndSizes = meta.story({
  render: () => (
    <div className='flex items-center gap-6'>
      <Spinner />
      <Spinner aria-label='Preparing preview' className='size-8' />
      <Button disabled aria-busy='true'>
        <Spinner aria-hidden='true' data-icon='inline-start' />
        Saving
      </Button>
    </div>
  ),
})
