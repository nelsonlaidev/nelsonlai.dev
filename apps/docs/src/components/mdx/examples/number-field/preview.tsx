import { NumberField } from '@nelsonlaidev/ui/components/number-field'
import { useState } from 'react'

export default function NumberFieldPreview() {
  const [seconds, setSeconds] = useState('1.5')

  return (
    <div className='grid w-full max-w-xs gap-3'>
      <NumberField label='Duration in seconds' unit='s' min={0} step={0.25} value={seconds} onChange={setSeconds} />
      <output className='font-mono text-sm text-copy'>
        {seconds === '' ? 'Enter a duration' : `${Number(seconds) * 1000} ms`}
      </output>
    </div>
  )
}
