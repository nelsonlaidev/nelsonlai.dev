import { Button } from '@nelsonlaidev/ui/components/button'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'

export default function ButtonStates() {
  return (
    <div className='flex flex-wrap items-center justify-center gap-3'>
      <Button disabled>Disabled</Button>
      <Button disabled aria-busy='true'>
        <Spinner aria-hidden='true' data-icon='inline-start' />
        Saving locally
      </Button>
    </div>
  )
}
