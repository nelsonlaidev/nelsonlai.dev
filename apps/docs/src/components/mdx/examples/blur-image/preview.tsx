import { BlurImage } from '@nelsonlaidev/ui/components/blur-image'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'
import { useEffect, useState } from 'react'

export default function BlurImagePreview() {
  const [waiting, setWaiting] = useState(false)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    if (!waiting) return
    const timer = globalThis.setTimeout(() => {
      setWaiting(false)
    }, 1500)

    return () => {
      globalThis.clearTimeout(timer)
    }
  }, [waiting])

  return (
    <div className='grid w-full max-w-80 gap-4'>
      {waiting ? (
        <Skeleton className='aspect-8/5 w-full'>
          <span className='sr-only'>Waiting for image</span>
        </Skeleton>
      ) : (
        <BlurImage
          key={revision}
          src='/dial.svg'
          alt='Illustrated instrument dial'
          width={640}
          height={400}
          imageClassName='w-full'
        />
      )}
      <div className='flex flex-wrap justify-center gap-2'>
        <Button
          variant='outline'
          size='sm'
          disabled={waiting}
          onClick={() => {
            setRevision(revision + 1)
          }}
        >
          Remount
        </Button>
        <Button
          variant='outline'
          size='sm'
          disabled={waiting}
          onClick={() => {
            setWaiting(true)
          }}
        >
          Delay 1.5 s
        </Button>
      </div>
    </div>
  )
}
