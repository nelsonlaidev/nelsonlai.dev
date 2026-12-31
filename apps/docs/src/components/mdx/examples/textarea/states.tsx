import { Field, FieldError, FieldGroup, FieldLabel } from '@nelsonlaidev/ui/components/field'
import { Textarea } from '@nelsonlaidev/ui/components/textarea'
import { useId, useState } from 'react'

export default function TextareaStates() {
  const id = useId()
  const [note, setNote] = useState('')
  const invalid = !note.trim()

  return (
    <FieldGroup className='max-w-md'>
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <Textarea defaultValue='Unavailable note' />
      </Field>
      <Field>
        <FieldLabel>Read only</FieldLabel>
        <Textarea readOnly value='The original note is locked. You can still select text and copy it to your reply.' />
      </Field>
      <Field invalid={invalid}>
        <FieldLabel>Reply</FieldLabel>
        <Textarea
          required
          value={note}
          aria-describedby={invalid ? id : undefined}
          onChange={(event) => {
            setNote(event.currentTarget.value)
          }}
        />
        {invalid && <FieldError id={id}>Write a reply.</FieldError>}
      </Field>
    </FieldGroup>
  )
}
