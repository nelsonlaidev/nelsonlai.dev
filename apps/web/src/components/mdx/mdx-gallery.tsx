import { css } from '@detent/ui/css'
import { CatchBoundary } from '@tanstack/react-router'
import { createContext, lazy, Suspense, use, useCallback, useMemo, useRef, useState, useTransition } from 'react'
import { createPortal } from 'react-dom'

import { LoadingStatus } from '@/components/loading-status'
import { m } from '@/paraglide/messages'

const MdxLightbox = lazy(async () => import('./mdx-lightbox'))

export type GalleryImage = {
  src: string
  alt?: string
  width?: number
  height?: number
}

type GalleryContextProps = {
  register: (trigger: HTMLButtonElement, image: GalleryImage) => () => void
  open: (trigger: HTMLButtonElement, caption: HTMLElement) => void
  loading: boolean
}

const GalleryContext = createContext<GalleryContextProps | null>(null)
GalleryContext.displayName = 'MdxGallery'

export function useMdxGallery() {
  const gallery = use(GalleryContext)

  if (!gallery) {
    throw new Error('useMdxGallery must be used within <MdxGallery />')
  }

  return gallery
}

type GallerySelection = {
  images: GalleryImage[]
  index: number
  trigger: HTMLButtonElement
  caption: HTMLElement
}

type MdxGalleryProps = {
  children: React.ReactNode
}

export function MdxGallery(props: MdxGalleryProps) {
  const { children } = props

  const [selection, setSelection] = useState<GallerySelection | null>(null)
  const [loading, startTransition] = useTransition()
  const imagesRef = useRef(new Map<HTMLButtonElement, GalleryImage>())

  const register = useCallback((trigger: HTMLButtonElement, image: GalleryImage) => {
    imagesRef.current.set(trigger, image)

    return () => {
      imagesRef.current.delete(trigger)
    }
  }, [])

  const open = useCallback(
    (trigger: HTMLButtonElement, caption: HTMLElement) => {
      const image = imagesRef.current.get(trigger)
      if (!image) return

      const images = [...imagesRef.current.entries()]
        .toSorted(([left], [right]) =>
          left.compareDocumentPosition(right) === Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        )
        .map(([, item]) => item)

      startTransition(() => {
        setSelection({ images, index: images.indexOf(image), trigger, caption })
      })
    },
    [startTransition],
  )

  const context = useMemo(() => ({ register, open, loading }), [register, open, loading])

  function close() {
    setSelection(null)
    selection?.trigger.focus({ preventScroll: true })
  }

  return (
    <GalleryContext value={context}>
      {children}
      {loading && <LoadingStatus />}
      <Suspense fallback={null}>
        {selection && (
          <CatchBoundary
            getResetKey={() => selection}
            errorComponent={() =>
              createPortal(
                <span
                  className={css({
                    display: 'block',
                    marginTop: '2',
                    color: 'foreground',
                    fontSize: 'sm',
                    lineHeight: 'sm',
                  })}
                >
                  <span role='alert'>{m.blog_image_viewer_error()}</span>{' '}
                  <a
                    className={css({ color: 'copy', textDecorationLine: 'underline' })}
                    href={selection.images[selection.index]?.src}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    {m.blog_image_viewer_original()}
                  </a>
                </span>,
                selection.caption,
              )
            }
          >
            <MdxLightbox images={selection.images} index={selection.index} close={close} />
          </CatchBoundary>
        )}
      </Suspense>
    </GalleryContext>
  )
}
