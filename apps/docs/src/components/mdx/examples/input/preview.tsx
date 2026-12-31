import { Input } from '@nelsonlaidev/ui/components/input'
import { Label } from '@nelsonlaidev/ui/components/label'
import { useId } from 'react'

export default function InputPreview() {
  const id = useId()

  return (
    <div className='w-full max-w-sm space-y-4'>
      <div className='space-y-2'>
        <Label htmlFor={`${id}-note`}>Note</Label>
        <Input id={`${id}-note`} placeholder='Write a note' />
      </div>
      <div className='space-y-2'>
        <Label htmlFor={`${id}-disabled`}>Disabled</Label>
        <Input id={`${id}-disabled`} disabled defaultValue='Unavailable' />
      </div>
      <div className='space-y-2'>
        <Label htmlFor={`${id}-readonly`}>Read only</Label>
        <Input id={`${id}-readonly`} readOnly value='Copyable value' />
      </div>
    </div>
  )
}
