import { cn } from '@nelsonlaidev/ui/cn'
import { BlurImage } from '@nelsonlaidev/ui/components/blur-image'
import { ImageOffIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import contentImages from 'virtual:content-artwork'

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
    <figure className='mt-7 mb-5 max-[801px]:mt-6 max-[801px]:mb-4'>
      {failed ? (
        <div
          className='mb-4 flex min-h-28 items-center justify-center gap-2 rounded-panel border bg-muted px-4 text-sm text-muted-foreground max-[801px]:rounded-xl'
          style={{ aspectRatio: width && height ? `${width} / ${height}` : undefined }}
        >
          <ImageOffIcon className='size-4 shrink-0' aria-hidden='true' />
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
          className='relative mb-4 block w-full cursor-zoom-in rounded-panel focus-visible:outline-offset-5 max-[801px]:rounded-xl'
        >
          <BlurImage
            src={src}
            srcSet={src ? contentImages[src] : undefined}
            sizes='(width < 801px) 92vw, 760px'
            alt={alt}
            width={width}
            height={height}
            className={cn('rounded-panel border max-[801px]:rounded-xl', className)}
            onError={(event) => {
              setFailedSource(src)
              onError?.(event)
            }}
            {...rest}
          />
        </button>
      )}
      {alt && (
        <figcaption ref={captionRef} className='text-center wrap-anywhere'>
          <span>{alt}</span>
        </figcaption>
      )}
    </figure>
  )
}
