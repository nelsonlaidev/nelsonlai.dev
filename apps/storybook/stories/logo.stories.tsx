import { Logo } from '@nelsonlaidev/ui/components/logo'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'Nelson Lai mark 02 adapts to the theme by default. Use light or dark for fixed surfaces. Keep the 34 by 24 proportions and clear space around the notch.',
      },
    },
  },
  title: 'Essentials/Logo',
  component: Logo,
  argTypes: {
    variant: { control: 'radio', options: ['auto', 'light', 'dark'] },
    className: {
      control: 'select',
      options: ['w-6', 'w-12', 'w-20'],
    },
  },
  args: { 'aria-label': 'Nelson Lai', className: 'w-12', variant: 'auto' },
})

export const Playground = meta.story({})

export const SizesAndSurfaces = meta.story({
  render: () => (
    <div className='flex flex-wrap items-center gap-8'>
      <Logo aria-label='Nelson Lai' className='w-8' />
      <Logo aria-label='Nelson Lai' className='w-16' />
      <div className='rounded-lg bg-[#181818] p-6'>
        <Logo aria-label='Nelson Lai' className='w-20' variant='dark' />
      </div>
    </div>
  ),
})
