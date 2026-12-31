import { Field, FieldLabel } from './field'
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from './input-group'

type NumberFieldProps = Omit<
  React.ComponentProps<'input'>,
  'type' | 'onChange' | 'value' | 'defaultValue' | 'children'
> & {
  label: string
  unit?: string
  value?: string | number
  defaultValue?: string | number
  /** Preserve an empty field and let the caller decide when to parse the value. */
  onChange?: (value: string) => void
}

export function NumberField(props: NumberFieldProps) {
  const { label, unit, onChange, disabled, ...input } = props

  return (
    <Field data-slot='number-field' disabled={disabled}>
      <FieldLabel>{label}</FieldLabel>
      <InputGroup>
        <InputGroupInput
          {...input}
          type='number'
          disabled={disabled}
          onChange={(event) => onChange?.(event.currentTarget.value)}
        />
        {unit && (
          <InputGroupAddon align='inline-end'>
            <InputGroupText>{unit}</InputGroupText>
          </InputGroupAddon>
        )}
      </InputGroup>
    </Field>
  )
}
