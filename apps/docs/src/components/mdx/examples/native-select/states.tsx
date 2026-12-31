import { Field, FieldError, FieldGroup, FieldLabel } from '@nelsonlaidev/ui/components/field'
import { NativeSelect } from '@nelsonlaidev/ui/components/native-select'
import { useId, useState } from 'react'

export default function NativeSelectStates() {
  const id = useId()
  const [format, setFormat] = useState('')

  return (
    <FieldGroup className='max-w-60'>
      <Field disabled>
        <FieldLabel>Source</FieldLabel>
        <NativeSelect>
          <option>All projects</option>
        </NativeSelect>
      </Field>
      <Field invalid={!format}>
        <FieldLabel>Export format</FieldLabel>
        <NativeSelect
          required
          value={format}
          aria-describedby={format ? undefined : id}
          onChange={(event) => {
            setFormat(event.currentTarget.value)
          }}
        >
          <option value=''>Choose a format</option>
          <option value='csv'>CSV</option>
          <option value='json'>JSON</option>
        </NativeSelect>
        {!format && <FieldError id={id}>Select a format to continue.</FieldError>}
      </Field>
    </FieldGroup>
  )
}
