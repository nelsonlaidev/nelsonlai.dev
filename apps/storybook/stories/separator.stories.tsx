import { Separator } from '@nelsonlaidev/ui/components/separator'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'Use a single hairline between sibling groups. Vertical rules stretch with the parent.',
      },
    },
  },
  title: 'Essentials/Separator',
  component: Separator,
  argTypes: { orientation: { control: 'radio', options: ['horizontal', 'vertical'] } },
  args: { orientation: 'horizontal' },
})

export const Playground = meta.story({
  render: (args) => (
    <div className='flex h-24 max-w-60 items-center justify-center'>
      <Separator {...args} />
    </div>
  ),
})

export const Orientations = meta.story({
  render: () => (
    <div className='max-w-md space-y-6'>
      <p>First section</p>
      <Separator />
      <p>Second section</p>
      <div className='flex h-8 items-center gap-4'>
        <span>Overview</span>
        <Separator orientation='vertical' />
        <span>Details</span>
      </div>
    </div>
  ),
})
