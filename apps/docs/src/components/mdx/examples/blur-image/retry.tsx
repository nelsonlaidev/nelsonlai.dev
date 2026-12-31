import { BlurImage } from '@nelsonlaidev/ui/components/blur-image'
import { Button } from '@nelsonlaidev/ui/components/button'
import { useState } from 'react'

export default function ImageFailure() {
  const [failed, setFailed] = useState(false)
  const [src, setSrc] = useState('/dial.svg')

  return (
    <div className='grid w-full max-w-72 justify-items-center gap-4'>
      {failed ? (
        <output className='grid aspect-8/5 w-full place-items-center rounded-lg bg-muted'>Image unavailable</output>
      ) : (
        <BlurImage
          src={src}
          alt='Instrument dial'
          width={640}
          height={400}
          lazy={false}
          onError={() => {
            setFailed(true)
          }}
        />
      )}
      <Button
        variant='outline'
        size='sm'
        onClick={() => {
          setSrc(failed ? '/dial.svg' : 'data:,')
          setFailed(false)
        }}
      >
        {failed ? 'Retry' : 'Simulate error'}
      </Button>
    </div>
  )
}
