import { Button } from '@nelsonlaidev/ui/components/button'
import { Progress } from '@nelsonlaidev/ui/components/progress'
import { useState } from 'react'

export default function ProgressPreview() {
  const [completed, setCompleted] = useState(2)
  const total = 5

  return (
    <div className='grid w-full max-w-xs gap-4'>
      <label className='grid gap-3 text-sm font-medium'>
        Sample export · {completed} of {total} files
        <Progress value={completed} max={total} />
      </label>
      <Button
        variant='outline'
        onClick={() => {
          setCompleted(completed === total ? 0 : completed + 1)
        }}
      >
        {completed === total ? 'Reset' : 'Complete next file'}
      </Button>
    </div>
  )
}
