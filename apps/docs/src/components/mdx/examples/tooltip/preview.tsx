import { Button } from '@nelsonlaidev/ui/components/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@nelsonlaidev/ui/components/tooltip'
import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon } from 'lucide-react'
import { useState } from 'react'

const edges = [
  { side: 'top', icon: ArrowUpIcon },
  { side: 'right', icon: ArrowRightIcon },
  { side: 'bottom', icon: ArrowDownIcon },
  { side: 'left', icon: ArrowLeftIcon },
] as const

export default function TooltipPreview() {
  const [selected, setSelected] = useState('top')

  return (
    <TooltipProvider>
      <div className='flex flex-wrap justify-center gap-2'>
        {edges.map(({ side, icon: Icon }) => (
          <Tooltip key={side}>
            <TooltipTrigger
              render={<Button size='icon' variant={selected === side ? 'default' : 'outline'} />}
              aria-label={`Align to ${side}`}
              aria-pressed={selected === side}
              onClick={() => {
                setSelected(side)
              }}
            >
              <Icon aria-hidden='true' />
            </TooltipTrigger>
            <TooltipContent side={side}>Align to {side}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}
