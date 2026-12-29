import { BlurImage } from '@nelsonlaidev/ui/components/blur-image'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'
import { useEffect, useState } from 'react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'Reserve the source ratio to prevent layout shifts. Inspect the loaded, eager and failed states.',
      },
    },
  },
  title: 'Essentials/Blur image',
  component: BlurImage,
  args: { width: 640, height: 400, className: 'max-w-sm', imageClassName: 'w-full' },
})

function ImageExample(props: { slow?: boolean }) {
  const [waiting, setWaiting] = useState(props.slow)
  useEffect(() => {
    if (!waiting) return
    const timer = globalThis.setTimeout(() => {
      setWaiting(false)
    }, 1700)
    return () => {
      globalThis.clearTimeout(timer)
    }
  }, [waiting])
  const [revision, setRevision] = useState(0)

  return (
    <div className='max-w-md space-y-4'>
      {waiting ? (
        <output>
          <span className='sr-only'>Waiting for image</span>
          <Skeleton className='aspect-8/5 w-full' />
        </output>
      ) : (
        <BlurImage
          key={revision}
          src='./dial.svg'
          alt='Illustrated instrument dial'
          width={640}
          height={400}
          imageClassName='w-full'
        />
      )}
      <Button
        variant='outline'
        onClick={() => {
          setWaiting(props.slow)
          setRevision((value) => value + 1)
        }}
      >
        {props.slow ? 'Delay mounting the image' : 'Remount cached image'}
      </Button>
    </div>
  )
}

export const Loaded = meta.story({
  render: () => <ImageExample />,
})

export const Eager = meta.story({
  args: { src: './dial.svg', alt: 'Eager dial illustration', lazy: false },
})

export const Failed = meta.story({
  args: { src: './missing-image.png', alt: 'Unavailable dial illustration' },
})

export const DelayedMount = meta.story({ render: () => <ImageExample slow /> })
