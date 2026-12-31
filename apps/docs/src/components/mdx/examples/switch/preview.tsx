import { Label } from '@nelsonlaidev/ui/components/label'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { useId, useState } from 'react'

export default function SwitchPreview() {
  const id = useId()
  const [checked, setChecked] = useState(true)

  return (
    <div className='w-full max-w-xs space-y-4'>
      <div className='flex items-center justify-between gap-3'>
        <Label htmlFor={id}>Show timestamps</Label>
        <Switch id={id} checked={checked} onCheckedChange={setChecked} />
      </div>
      <div className='flex items-center justify-between gap-3 border-t pt-4 text-sm text-copy'>
        Draft saved
        {checked && (
          <time className='font-mono text-xs' dateTime='14:05'>
            14:05
          </time>
        )}
      </div>
    </div>
  )
}
