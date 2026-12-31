import { Label } from '@nelsonlaidev/ui/components/label'
import { ResponsiveSelect } from '@nelsonlaidev/ui/components/select'
import { useId, useState } from 'react'

const options = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Project name' },
]

export default function ResponsiveSelectExample() {
  const id = useId()
  const [order, setOrder] = useState('newest')

  return (
    <div className='flex flex-wrap justify-center gap-5'>
      {(['auto', 'native', 'custom'] as const).map((mode) => (
        <div key={mode} className='grid w-40 gap-2'>
          <Label htmlFor={id + mode} className='capitalize'>
            <span className='sr-only'>Sort projects, </span>
            {mode}
          </Label>
          <ResponsiveSelect id={id + mode} mode={mode} value={order} onValueChange={setOrder} options={options} />
        </div>
      ))}
    </div>
  )
}
