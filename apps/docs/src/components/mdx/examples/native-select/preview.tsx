import { Label } from '@nelsonlaidev/ui/components/label'
import { NativeSelect } from '@nelsonlaidev/ui/components/native-select'
import { ListFilterIcon } from 'lucide-react'
import { useId, useState } from 'react'

const projects = ['Studio', 'Atlas', 'Draft']

export default function NativeSelectPreview() {
  const id = useId()
  const [order, setOrder] = useState('newest')

  let sorted = projects
  if (order === 'title') sorted = projects.toSorted()
  if (order === 'oldest') sorted = projects.toReversed()

  return (
    <div className='grid w-full max-w-60 gap-3'>
      <Label htmlFor={id}>Sort projects</Label>
      <NativeSelect
        id={id}
        startIcon={<ListFilterIcon aria-hidden='true' />}
        value={order}
        onChange={(event) => {
          setOrder(event.currentTarget.value)
        }}
      >
        <option value='newest'>Newest first</option>
        <option value='oldest'>Oldest first</option>
        <option value='title'>Project name</option>
      </NativeSelect>
      <output className='text-sm text-copy'>{sorted.join(' · ')}</output>
    </div>
  )
}
