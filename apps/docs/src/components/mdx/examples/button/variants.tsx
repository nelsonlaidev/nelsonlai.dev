import { Button } from '@nelsonlaidev/ui/components/button'
import { useState } from 'react'

const actions = [
  { variant: 'default', label: 'Save' },
  { variant: 'outline', label: 'Cancel' },
  { variant: 'secondary', label: 'Duplicate' },
  { variant: 'ghost', label: 'Edit' },
  { variant: 'destructive', label: 'Delete' },
  { variant: 'link', label: 'Details' },
] as const

export default function ButtonVariants() {
  const [selected, setSelected] = useState<(typeof actions)[number]>(actions[0])

  return (
    <div className='grid justify-items-center gap-5'>
      <div className='flex flex-wrap justify-center gap-3'>
        {actions.map((action) => (
          <Button
            key={action.variant}
            variant={action.variant}
            onClick={() => {
              setSelected(action)
            }}
          >
            {action.label}
          </Button>
        ))}
      </div>
      <output className='text-center font-mono text-xs text-muted-foreground'>
        {`<Button variant="${selected.variant}">${selected.label}</Button>`}
      </output>
    </div>
  )
}
