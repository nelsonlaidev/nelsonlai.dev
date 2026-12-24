import { Input } from '@detent/ui/components/input'
import { Label } from '@detent/ui/components/label'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'A persistent label names the field. Connect validation details with aria-describedby.',
      },
    },
  },
  title: 'Forms/Input',
  component: Input,
  argTypes: { 'aria-invalid': { control: 'boolean' } },
  args: {
    'aria-label': 'Note',
    placeholder: 'Write a note',
    disabled: false,
    readOnly: false,
    'aria-invalid': false,
    className: css({ maxWidth: 'md' }),
  },
})

export const Playground = meta.story({})

export const States = meta.story({
  render: () => (
    <div
      className={css({
        display: 'grid',
        gap: '4',
        maxWidth: 'xl',
        sm: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
      })}
    >
      <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
        <Label htmlFor='input-default'>Editable</Label>
        <Input id='input-default' placeholder='Write locally' />
      </div>
      <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
        <Label htmlFor='input-disabled'>Disabled</Label>
        <Input id='input-disabled' disabled defaultValue='Unavailable' />
      </div>
      <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
        <Label htmlFor='input-readonly'>Read only</Label>
        <Input id='input-readonly' readOnly value='Copyable value' />
      </div>
      <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
        <Label htmlFor='input-invalid'>Email</Label>
        <Input
          id='input-invalid'
          type='email'
          aria-invalid='true'
          aria-describedby='input-error'
          defaultValue='invalid'
        />
        <p id='input-error' className={css({ color: 'destructive', fontSize: 'sm', lineHeight: 'sm' })}>
          Enter a valid email address.
        </p>
      </div>
    </div>
  ),
})

export const Types = meta.story({
  render: () => (
    <div className={css({ maxWidth: 'sm', '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
      <Input type='search' aria-label='Search locally' placeholder='Search' />
      <Input type='number' aria-label='Quantity' defaultValue={3} min={0} />
      <Input type='file' aria-label='Choose a local file' />
    </div>
  ),
})
