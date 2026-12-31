import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { buttonVariants } from '@nelsonlaidev/ui/components/button-styles'
import { ArrowRightIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'

export default function ButtonComposition() {
  const [count, setCount] = useState(0)

  return (
    <div className='flex flex-wrap items-center justify-center gap-3'>
      <Button
        onClick={() => {
          setCount((value) => value + 1)
        }}
      >
        <PlusIcon aria-hidden='true' data-icon='inline-start' />
        Add item
        <output>{count}</output>
      </Button>
      <a className={cn(buttonVariants({ size: 'lg', variant: 'outline' }))} href='/components/button#api' target='_top'>
        View API
        <ArrowRightIcon aria-hidden='true' data-icon='inline-end' />
      </a>
    </div>
  )
}
