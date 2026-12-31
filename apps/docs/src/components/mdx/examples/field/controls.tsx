import { Field, FieldGroup, FieldLabel } from '@nelsonlaidev/ui/components/field'
import { ResponsiveSelect } from '@nelsonlaidev/ui/components/select'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { Textarea } from '@nelsonlaidev/ui/components/textarea'
import { useState } from 'react'

const options = [
  { value: 'en', label: 'English', lang: 'en' },
  { value: 'ja', label: '日本語', lang: 'ja' },
]

export default function FieldControls() {
  const [disabled, setDisabled] = useState(true)
  const [language, setLanguage] = useState('ja')

  return (
    <FieldGroup className='max-w-sm'>
      <Field orientation='horizontal'>
        <FieldLabel>Lock draft</FieldLabel>
        <Switch checked={disabled} onCheckedChange={setDisabled} />
      </Field>
      <Field name='note' disabled={disabled}>
        <FieldLabel>Note</FieldLabel>
        <Textarea defaultValue='A local draft' />
      </Field>
      {(['native', 'custom'] as const).map((mode) => (
        <Field key={mode} name={mode} disabled={disabled}>
          <FieldLabel>Language ({mode})</FieldLabel>
          <ResponsiveSelect mode={mode} value={language} options={options} onValueChange={setLanguage} />
        </Field>
      ))}
    </FieldGroup>
  )
}
