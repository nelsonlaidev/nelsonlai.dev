import { BlurImage } from '@detent/ui/components/blur-image'
import { css, cx } from '@detent/ui/css'
import { ImageOffIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { m } from '@/paraglide/messages'

import { useMdxGallery } from './mdx-gallery'

export function MdxImage(props: React.ComponentProps<typeof BlurImage>) {
  const { alt, className, src, width, height, onError, ...rest } = props

  const { register, open, loading } = useMdxGallery()
  const [failedSource, setFailedSource] = useState<string>()
  const failed = failedSource === src
  const triggerRef = useRef<HTMLButtonElement>(null)
  const captionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (failed || !triggerRef.current) return

    // A server-rendered image may have failed before React attached its error handler.
    const image = triggerRef.current.querySelector('img')
    if (image?.complete && !image.naturalWidth) {
      setFailedSource(src)
      return
    }

    return register(triggerRef.current, {
      src,
      alt,
      width: width === undefined ? undefined : Number(width),
      height: height === undefined ? undefined : Number(height),
    })
  }, [failed, register, src, alt, width, height])

  return (
    <figure
      className={css({
        marginBottom: '5',
        marginTop: '7',
        _mobile: { marginBottom: '4', marginTop: '6' },
      })}
    >
      {failed ? (
        <div
          className={css({
            display: 'flex',
            gap: '2',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 'panel',
            borderWidth: '1px',
            minHeight: '28',
            marginBottom: '4',
            paddingInline: '4',
            color: 'muted-foreground',
            fontSize: 'sm',
            lineHeight: 'sm',
            backgroundColor: 'muted',
            _mobile: { borderRadius: 'xl' },
          })}
          style={{ aspectRatio: width && height ? `${width} / ${height}` : undefined }}
        >
          <ImageOffIcon className={css({ flexShrink: '0', boxSize: '4' })} aria-hidden='true' />
          {m.blog_image_unavailable()}
        </div>
      ) : (
        <button
          ref={triggerRef}
          type='button'
          aria-label={m.blog_image_viewer_enlarge({ alt })}
          aria-haspopup='dialog'
          aria-busy={loading || undefined}
          onClick={(event) => {
            open(event.currentTarget, captionRef.current ?? event.currentTarget)
          }}
          className={css({
            cursor: 'zoom-in',
            display: 'block',
            position: 'relative',
            borderRadius: 'panel',
            width: 'full',
            marginBottom: '4',
            _focusVisible: { outlineOffset: '[5px]' },
            _mobile: { borderRadius: 'xl' },
          })}
        >
          <BlurImage
            src={src}
            alt={alt}
            width={width}
            height={height}
            className={cx(
              css({ borderRadius: 'panel', borderWidth: '1px', _mobile: { borderRadius: 'xl' } }),
              className,
            )}
            onError={(event) => {
              setFailedSource(src)
              onError?.(event)
            }}
            {...rest}
          />
        </button>
      )}
      {alt && (
        <figcaption ref={captionRef} className={css({ textAlign: 'center', overflowWrap: 'anywhere' })}>
          <span>{alt}</span>
        </figcaption>
      )}
    </figure>
  )
}
