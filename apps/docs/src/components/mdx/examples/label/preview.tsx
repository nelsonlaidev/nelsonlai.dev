import { Input } from '@nelsonlaidev/ui/components/input'
import { Label } from '@nelsonlaidev/ui/components/label'
import { useId } from 'react'

export default function LabelPreview() {
  const id = useId()

  return (
    <div className='w-full max-w-sm space-y-2'>
      <Label htmlFor={id}>Display name</Label>
      <Input id={id} placeholder='Alex Chen' />
    </div>
  )
}
