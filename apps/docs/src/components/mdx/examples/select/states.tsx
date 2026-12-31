import { Label } from '@nelsonlaidev/ui/components/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@nelsonlaidev/ui/components/select'
import { useId, useState } from 'react'

export default function SelectStates() {
  const id = useId()
  const [invalid, setInvalid] = useState(true)

  return (
    <div className='flex flex-wrap items-start justify-center gap-5'>
      {['Small', 'Disabled', 'Required'].map((label) => {
        const required = label === 'Required'
        const showError = required && invalid

        return (
          <div key={label} className='grid w-36 gap-2'>
            <Label htmlFor={id + label}>{label}</Label>
            <Select
              defaultValue={required ? null : 'Draft'}
              disabled={label === 'Disabled'}
              required={required}
              onValueChange={() => {
                if (required) setInvalid(false)
              }}
            >
              <SelectTrigger
                id={id + label}
                className='w-full'
                size={label === 'Small' ? 'sm' : 'default'}
                aria-invalid={showError}
                aria-describedby={showError ? id : undefined}
              >
                <SelectValue placeholder='Status' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='Draft'>Draft</SelectItem>
                <SelectItem value='Published'>Published</SelectItem>
              </SelectContent>
            </Select>
            {showError && (
              <span id={id} className='text-xs text-destructive'>
                Choose a status.
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
