import { Label } from '@nelsonlaidev/ui/components/label'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { useId, useState } from 'react'

export default function SwitchStates() {
  const id = useId()
  const [enabled, setEnabled] = useState(false)

  return (
    <div className='w-full max-w-xs space-y-5'>
      {(['sm', 'default'] as const).map((size) => (
        <div key={size} className='flex items-center justify-between gap-3'>
          <Label htmlFor={`${id}-${size}`}>{size === 'sm' ? 'Small' : 'Default'}</Label>
          <Switch id={`${id}-${size}`} size={size} />
        </div>
      ))}
      <div className='flex items-center justify-between gap-3'>
        <Label htmlFor={`${id}-disabled`}>Disabled and checked</Label>
        <Switch id={`${id}-disabled`} disabled defaultChecked />
      </div>
      <div className='flex items-center justify-between gap-3'>
        <Label htmlFor={`${id}-sync`}>Sync drafts</Label>
        <Switch
          id={`${id}-sync`}
          checked={enabled}
          onCheckedChange={setEnabled}
          aria-invalid={!enabled}
          aria-describedby={enabled ? undefined : `${id}-hint`}
        />
      </div>
      {!enabled && (
        <p id={`${id}-hint`} className='text-sm text-destructive'>
          Turn on sync to share drafts.
        </p>
      )}
    </div>
  )
}
