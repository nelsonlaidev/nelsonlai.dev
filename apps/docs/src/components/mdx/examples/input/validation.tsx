import { Input } from '@nelsonlaidev/ui/components/input'
import { Label } from '@nelsonlaidev/ui/components/label'
import { useId, useState } from 'react'

export default function InputValidation() {
  const id = useId()
  const [invalid, setInvalid] = useState(true)

  return (
    <div className='w-full max-w-sm space-y-2'>
      <Label htmlFor={id}>Email</Label>
      <Input
        id={id}
        type='email'
        defaultValue='alex@'
        required
        aria-invalid={invalid}
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          setInvalid(!event.currentTarget.validity.valid)
        }}
      />
      <p id={`${id}-hint`} className='text-sm text-muted-foreground'>
        {invalid ? <span className='text-destructive'>Enter a valid email address.</span> : 'Email format accepted.'}
      </p>
    </div>
  )
}
