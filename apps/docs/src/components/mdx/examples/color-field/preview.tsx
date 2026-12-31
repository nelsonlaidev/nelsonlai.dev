import { ColorField } from '@nelsonlaidev/ui/components/color-field'
import { useState } from 'react'

export default function ColorFieldPreview() {
  const [color, setColor] = useState('#ff561c')

  return (
    <div className='grid w-full max-w-xs gap-4'>
      <ColorField label='Accent color' pickerLabel='Pick accent color' value={color} onChange={setColor} />
      <output className='flex items-center gap-2 font-mono text-xs text-copy'>
        <span aria-hidden='true' className='size-2 rounded-full' style={{ backgroundColor: color }} />
        {color}
      </output>
    </div>
  )
}
