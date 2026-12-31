import { Button } from '@nelsonlaidev/ui/components/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@nelsonlaidev/ui/components/tooltip'
import { useState } from 'react'

export default function LongTooltip() {
  const [pinned, setPinned] = useState(false)

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger
          render={<Button variant={pinned ? 'default' : 'outline'} />}
          aria-pressed={pinned}
          onClick={() => {
            setPinned(!pinned)
          }}
        >
          Pin draft
        </TooltipTrigger>
        <TooltipContent className='max-w-64'>
          Pinned drafts stay at the top of your list when you sort by date.
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
