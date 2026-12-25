import { css, cx } from '@detent/ui/css'
import { useLayoutEffect, useRef, useState } from 'react'

import { Skeleton } from './skeleton'

type BlurImageProps = React.ComponentProps<'img'> & {
  alt: string
  src: string
  lazy?: boolean
  imageClassName?: string
}

export function BlurImage(props: BlurImageProps) {
  const {
    className,
    imageClassName,
    lazy = true,
    loading = lazy ? 'lazy' : 'eager',
    fetchPriority = loading === 'eager' ? 'high' : 'auto',
    decoding = 'async',
    style,
    alt,
    ...image
  } = props

  const frameRef = useRef<HTMLDivElement>(null)
  const [pending, setPending] = useState(false)

  // Observe the request without taking over the caller's image ref or event handlers.
  useLayoutEffect(() => {
    const element = frameRef.current?.querySelector('img')

    if (!element || loading === 'eager' || element.complete) {
      setPending(false)
      return
    }

    setPending(true)

    function settle() {
      setPending(false)
    }

    element.addEventListener('load', settle)
    element.addEventListener('error', settle)

    return () => {
      element.removeEventListener('load', settle)
      element.removeEventListener('error', settle)
    }
  }, [image.src, image.srcSet, image.sizes, loading])

  const ratio = image.width && image.height ? `${image.width} / ${image.height}` : undefined

  return (
    <div
      ref={frameRef}
      className={cx(
        css({
          _lowSpecificity: {
            position: 'relative',
            borderRadius: 'lg',
            color: 'muted-foreground',
            fontSize: 'sm',
            lineHeight: 'sm',
            backgroundColor: 'surface',
            overflow: 'hidden',
          },
        }),
        className,
      )}
      data-loading={pending}
    >
      <img
        {...image}
        alt={alt}
        decoding={decoding}
        fetchPriority={fetchPriority}
        loading={loading}
        style={{ aspectRatio: ratio, ...style }}
        className={cx(
          css({
            _motionSafe: {
              transitionDuration: 'control',
              transitionProperty: 'filter',
              transitionTimingFunction: 'detent',
            },
          }),
          pending && css({ _motionSafe: { filter: '[blur(8px)]' } }),
          imageClassName,
        )}
      />
      {pending && (
        <Skeleton
          aria-hidden='true'
          className={css({
            inset: '0',
            position: 'absolute',
            borderRadius: 'none',
            backgroundColor: 'transparent',
            pointerEvents: 'none',
          })}
        />
      )}
    </div>
  )
}
