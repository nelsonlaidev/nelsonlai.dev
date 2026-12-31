import { Field, FieldGroup, FieldLabel } from '@nelsonlaidev/ui/components/field'
import { Input } from '@nelsonlaidev/ui/components/input'

export default function InputTypes() {
  return (
    <FieldGroup className='max-w-sm'>
      <Field>
        <FieldLabel>Search</FieldLabel>
        <Input type='search' placeholder='Try the clear button' />
      </Field>
      <Field>
        <FieldLabel>Quantity</FieldLabel>
        <Input type='number' defaultValue={3} min={0} />
      </Field>
      <Field>
        <FieldLabel>Local file</FieldLabel>
        <Input type='file' />
      </Field>
    </FieldGroup>
  )
}
