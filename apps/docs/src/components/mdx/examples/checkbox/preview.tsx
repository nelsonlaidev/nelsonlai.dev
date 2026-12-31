import { Checkbox } from '@nelsonlaidev/ui/components/checkbox'
import { Label } from '@nelsonlaidev/ui/components/label'
import { useState } from 'react'

const tasks = ['Review images', 'Check captions']

export default function CheckboxPreview() {
  const [selected, setSelected] = useState(tasks.slice(0, 1))

  return (
    <fieldset className='grid w-full max-w-xs gap-4'>
      <legend className='sr-only'>Publishing tasks</legend>
      <Label className='border-b pb-4'>
        <Checkbox
          checked={selected.length === tasks.length}
          indeterminate={selected.length > 0 && selected.length < tasks.length}
          onCheckedChange={(checked) => {
            setSelected(checked ? tasks : [])
          }}
        />
        All tasks
      </Label>
      {tasks.map((task) => (
        <Label key={task}>
          <Checkbox
            checked={selected.includes(task)}
            onCheckedChange={(checked) => {
              setSelected((items) => (checked ? [...items, task] : items.filter((item) => item !== task)))
            }}
          />
          {task}
        </Label>
      ))}
    </fieldset>
  )
}
