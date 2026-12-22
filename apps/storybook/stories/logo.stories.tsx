import { Logo } from '@detent/ui/components/logo'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Nelson Lai mark 02 uses #181818 on light surfaces. Keep the 34 by 24 proportions and clear space around the notch.',
      },
    },
  },
  title: 'Essentials/Logo',
  component: Logo,
  argTypes: {
    className: {
      control: 'select',
      options: ['w-6 dark:fill-current', 'w-12 dark:fill-current', 'w-20 dark:fill-current'],
    },
  },
  args: { 'aria-label': 'Nelson Lai', className: 'w-12 dark:fill-current' },
})

export const Playground = meta.story({})

export const SizesAndSurfaces = meta.story({
  render: () => (
    <div className='flex flex-wrap items-center gap-8'>
      <Logo aria-label='Nelson Lai' className='w-8 dark:fill-current' />
      <Logo aria-label='Nelson Lai' className='w-16 dark:fill-current' />
      <div className='rounded-lg bg-[#181818] p-6'>
        <Logo aria-label='Nelson Lai' className='w-20' fill='white' />
      </div>
    </div>
  ),
})
