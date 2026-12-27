import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@nelsonlaidev/ui/components/avatar'
import { CheckIcon } from 'lucide-react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component:
          'The fallback keeps the same footprint while the image loads. Initials and a presence marker also work in a group.',
      },
    },
  },
  title: 'Essentials/Avatar',
  component: Avatar,
  argTypes: { size: { control: 'radio', options: ['sm', 'default', 'lg'] } },
  args: { size: 'default' },
})

export const Playground = meta.story({
  render: (args) => (
    <Avatar {...args}>
      <AvatarFallback>NL</AvatarFallback>
    </Avatar>
  ),
})

export const SizesAndFallbacks = meta.story({
  render: () => (
    <div className='flex flex-wrap items-center gap-6'>
      {(['sm', 'default', 'lg'] as const).map((size) => (
        <Avatar key={size} size={size}>
          <AvatarImage src='./dial.svg' alt='Dial illustration' />
          <AvatarFallback>SF</AvatarFallback>
          <AvatarBadge>
            <CheckIcon aria-hidden='true' />
          </AvatarBadge>
        </Avatar>
      ))}
      <Avatar>
        <AvatarImage src='./missing-avatar.png' alt='Unavailable portrait' />
        <AvatarFallback>NL</AvatarFallback>
      </Avatar>
    </div>
  ),
})

export const Group = meta.story({
  render: () => (
    <AvatarGroup>
      {['NL', 'SF', 'UI'].map((initials) => (
        <Avatar key={initials} size='lg'>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>+3</AvatarGroupCount>
    </AvatarGroup>
  ),
})
