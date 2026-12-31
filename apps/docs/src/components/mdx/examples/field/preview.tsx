import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldValidationMessage,
} from '@nelsonlaidev/ui/components/field'
import { Input } from '@nelsonlaidev/ui/components/input'
import { Switch } from '@nelsonlaidev/ui/components/switch'

export default function FieldPreview() {
  return (
    <FieldSet className='w-full max-w-md min-w-0'>
      <FieldLegend>Profile</FieldLegend>
      <FieldGroup>
        <Field name='displayName' validationMode='onBlur'>
          <FieldLabel>Display name</FieldLabel>
          <Input required minLength={2} placeholder='Alex Chen' />
          <FieldDescription>Shown beside your comments.</FieldDescription>
          <FieldValidationMessage match='tooShort'>Use at least two characters.</FieldValidationMessage>
          <FieldValidationMessage match='valueMissing'>Enter a display name.</FieldValidationMessage>
        </Field>
        <FieldSeparator>Optional</FieldSeparator>
        <Field name='updates' orientation='horizontal'>
          <FieldContent>
            <FieldLabel>Reply notifications</FieldLabel>
            <FieldDescription>Email me when someone replies.</FieldDescription>
          </FieldContent>
          <Switch />
        </Field>
        <Field name='location' orientation='responsive'>
          <FieldLabel>Location</FieldLabel>
          <Input placeholder='Taipei' />
        </Field>
      </FieldGroup>
    </FieldSet>
  )
}
