import { Label } from '@detent/ui/components/label'
import { Textarea } from '@detent/ui/components/textarea'
import { css } from '@detent/ui/css'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: { component: 'Let multiline content grow. Keep the editor legible on touch screens.' },
    },
  },
  title: 'Forms/Textarea',
  component: Textarea,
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
        gap: '6',
        maxWidth: '3xl',
        sm: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
      })}
    >
      <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
        <Label htmlFor='textarea-local'>Local note</Label>
        <Textarea id='textarea-local' placeholder='Write a longer note…' rows={4} />
      </div>
      <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
        <Label htmlFor='textarea-disabled'>Disabled</Label>
        <Textarea id='textarea-disabled' disabled defaultValue='Unavailable note' />
      </div>
      <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
        <Label htmlFor='textarea-readonly'>Read only</Label>
        <Textarea
          id='textarea-readonly'
          readOnly
          value='A longer read-only passage remains selectable and can wrap across multiple lines on a narrow screen.'
        />
      </div>
      <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
        <Label htmlFor='textarea-invalid'>Invalid note</Label>
        <Textarea id='textarea-invalid' aria-invalid='true' aria-describedby='textarea-error' />
        <p id='textarea-error' className={css({ color: 'destructive', fontSize: 'sm', lineHeight: 'sm' })}>
          A note is required.
        </p>
      </div>
    </div>
  ),
})
