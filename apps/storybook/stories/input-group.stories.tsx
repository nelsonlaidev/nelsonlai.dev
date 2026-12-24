import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '@detent/ui/components/input-group'
import { css } from '@detent/ui/css'
import { PlusIcon, SearchIcon } from 'lucide-react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'One outline surrounds a control and its neighboring tools. Tab into each action separately.',
      },
    },
  },
  title: 'Forms/Input group',
})

export const InlineAddons = meta.story({
  render: () => (
    <div className={css({ maxWidth: 'md', '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon aria-hidden='true' />
        </InputGroupAddon>
        <InputGroupInput aria-label='Search components' placeholder='Search components' />
        <InputGroupAddon align='inline-end'>
          <InputGroupText>⌘ K</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label='Local address' defaultValue='example.invalid' />
        <InputGroupAddon align='inline-end'>
          <InputGroupButton>Copy</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label='Disabled search' disabled placeholder='Disabled' />
        <InputGroupAddon>
          <SearchIcon aria-hidden='true' />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label='Invalid input' aria-invalid='true' defaultValue='Invalid value' />
      </InputGroup>
    </div>
  ),
})

export const BlockAddons = meta.story({
  render: () => (
    <div className={css({ maxWidth: 'md', '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
      <InputGroup>
        <InputGroupAddon align='block-start' className={css({ borderBottomWidth: '1px', paddingBottom: '2' })}>
          <InputGroupText>Local draft</InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea aria-label='Draft text' placeholder='Write a longer draft…' />
        <InputGroupAddon align='block-end' className={css({ borderTopWidth: '1px', paddingTop: '2' })}>
          <InputGroupText>Plain text</InputGroupText>
          <InputGroupButton className={css({ marginLeft: 'auto' })} variant='outline' size='sm'>
            Save locally
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <div className={css({ display: 'flex', gap: '3' })}>
        {(['xs', 'sm', 'icon-xs', 'icon-sm'] as const).map((size) => (
          <InputGroupButton key={size} size={size} aria-label={`Add item ${size}`}>
            <PlusIcon aria-hidden='true' data-icon={size.startsWith('icon') ? undefined : 'inline-start'} />
            {!size.startsWith('icon') && size}
          </InputGroupButton>
        ))}
      </div>
    </div>
  ),
})
