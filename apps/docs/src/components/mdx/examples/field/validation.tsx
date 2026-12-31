import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from '@nelsonlaidev/ui/components/field'
import { Input } from '@nelsonlaidev/ui/components/input'
import { useId, useState } from 'react'

export default function FieldValidation() {
  const id = useId()
  const [name, setName] = useState('A B')

  const errors = []
  if (name.length < 4) errors.push({ message: 'Use at least four characters.' })
  if (name.includes(' ')) errors.push({ message: 'Remove spaces.' })

  return (
    <FieldSet className='w-full max-w-sm min-w-0'>
      <FieldLegend variant='label'>Account</FieldLegend>
      <FieldGroup>
        <Field invalid={errors.length > 0}>
          <FieldLabel>Username</FieldLabel>
          <Input
            value={name}
            aria-describedby={errors.length > 0 ? id : undefined}
            onChange={(event) => {
              setName(event.currentTarget.value)
            }}
          />
          <FieldError id={id} errors={errors} />
        </Field>
        <Field disabled>
          <FieldTitle>Account ID</FieldTitle>
          <Input aria-label='Account ID' defaultValue='001' />
        </Field>
      </FieldGroup>
    </FieldSet>
  )
}
