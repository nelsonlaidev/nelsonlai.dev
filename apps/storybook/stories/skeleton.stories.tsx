import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'Match the outline of the final content and keep the placeholder quiet under reduced motion.',
      },
    },
  },
  title: 'Feedback/Skeleton',
  component: Skeleton,
  argTypes: { className: { control: 'select', options: ['h-6 w-48', 'size-12 rounded-full', 'h-36 max-w-72'] } },
  args: { className: 'h-6 w-48' },
})

export const Playground = meta.story({})

export const Content = meta.story({
  render: () => (
    <div aria-busy='true' className='flex max-w-sm gap-4'>
      <output className='sr-only'>Loading profile</output>
      <Skeleton className='size-12 shrink-0 rounded-full' />
      <div className='flex-1 space-y-3'>
        <Skeleton className='h-4 w-3/4' />
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-1/2' />
      </div>
    </div>
  ),
})
