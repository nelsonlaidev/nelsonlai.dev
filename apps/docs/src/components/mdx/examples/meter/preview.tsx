import { Meter } from '@nelsonlaidev/ui/components/meter'
import { Slider } from '@nelsonlaidev/ui/components/slider'
import { useState } from 'react'

export default function MeterPreview() {
  const [level, setLevel] = useState(64)

  return (
    <div className='grid w-full max-w-xs gap-6'>
      <label className='grid gap-3 text-sm font-medium'>
        Input level · {level}%
        <Meter value={level} min={0} max={100} low={70} high={90} optimum={50} />
      </label>
      <Slider label='Simulated input' value={level} min={0} max={100} unit='%' onValueChange={setLevel} />
    </div>
  )
}
