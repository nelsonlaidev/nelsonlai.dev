import { BlurImage } from '@detent/ui/components/blur-image'
import { Button } from '@detent/ui/components/button'
import { Skeleton } from '@detent/ui/components/skeleton'
import { css } from '@detent/ui/css'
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
  args: { width: 640, height: 400, className: css({ maxWidth: 'sm' }), imageClassName: css({ width: 'full' }) },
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
    <div className={css({ maxWidth: 'md', '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
      {waiting ? (
        <Skeleton className={css({ aspectRatio: '[8/5]', width: 'full' })} aria-label='Waiting for image' />
      ) : (
        <BlurImage
          key={revision}
          src='./dial.svg'
          alt='Illustrated instrument dial'
          width={640}
          height={400}
          imageClassName={css({ width: 'full' })}
        />
      )}
      <Button
        variant='outline'
        onClick={() => {
          setWaiting(props.slow)
          setRevision((value) => value + 1)
        }}
      >
        {props.slow ? 'Simulate slow source' : 'Remount cached image'}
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

export const SlowSource = meta.story({ render: () => <ImageExample slow /> })
