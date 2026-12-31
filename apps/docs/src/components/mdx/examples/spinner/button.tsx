import { Button } from '@nelsonlaidev/ui/components/button'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { useEffect, useState } from 'react'

export default function SpinnerButton() {
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (!pending) return

    const timer = setTimeout(() => {
      setPending(false)
    }, 1500)

    return () => {
      clearTimeout(timer)
    }
  }, [pending])

  return (
    <Button
      className='min-w-32'
      disabled={pending}
      aria-busy={pending}
      onClick={() => {
        setPending(true)
      }}
    >
      {pending && <Spinner aria-hidden='true' data-icon='inline-start' />}
      {pending ? 'Saving' : 'Save draft'}
    </Button>
  )
}
