import { Label } from '@nelsonlaidev/ui/components/label'
import { Slider } from '@nelsonlaidev/ui/components/slider'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { useId, useState } from 'react'

export default function SliderPreview() {
  const id = useId()
  const [muted, setMuted] = useState(false)

  return (
    <div className='w-full max-w-sm space-y-3'>
      <Slider
        label='Volume'
        unit='%'
        min={0}
        max={100}
        defaultValue={65}
        step={5}
        disabled={muted}
        className='data-disabled:opacity-85'
      />
      <div className='flex items-center justify-between border-t pt-4'>
        <Label htmlFor={id}>Mute</Label>
        <Switch id={id} checked={muted} onCheckedChange={setMuted} />
      </div>
    </div>
  )
}
