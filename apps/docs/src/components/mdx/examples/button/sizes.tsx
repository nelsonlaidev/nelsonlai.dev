import { Button } from '@nelsonlaidev/ui/components/button'
import { PlusIcon } from 'lucide-react'
import { useState } from 'react'

const sizes = [
  ['xs', 'icon-xs'],
  ['sm', 'icon-sm'],
  ['default', 'icon'],
  ['lg', 'icon-lg'],
] as const

export default function ButtonSizes() {
  const [count, setCount] = useState(0)

  return (
    <div className='@container grid w-full justify-items-center gap-5'>
      <div className='grid grid-cols-2 gap-4 @xs:grid-cols-4'>
        {sizes.map(([size, iconSize]) => (
          <div key={size} className='grid grid-rows-[3rem_3rem] place-items-center gap-2'>
            <Button
              size={size}
              onClick={() => {
                setCount((value) => value + 1)
              }}
            >
              Add
            </Button>
            <Button
              variant='outline'
              size={iconSize}
              aria-label={`Add item (${iconSize})`}
              onClick={() => {
                setCount((value) => value + 1)
              }}
            >
              <PlusIcon aria-hidden='true' />
            </Button>
          </div>
        ))}
      </div>
      <output className='font-mono text-xs text-muted-foreground'>Items added: {count}</output>
    </div>
  )
}
