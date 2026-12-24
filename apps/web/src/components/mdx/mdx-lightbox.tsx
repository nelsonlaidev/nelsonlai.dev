import 'yet-another-react-lightbox/styles.css'
import '@/styles/mdx-lightbox.css'

import type { KeyboardEvent } from 'react'
import type { GalleryImage } from './mdx-gallery'

import { css, cx } from '@detent/ui/css'
import { ChevronLeftIcon, ChevronRightIcon, XIcon, ZoomInIcon, ZoomOutIcon } from 'lucide-react'
import { useRef } from 'react'
import Lightbox, { useController } from 'yet-another-react-lightbox'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'

import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { m } from '@/paraglide/messages'

type MdxLightboxProps = {
  images: GalleryImage[]
  index: number
  close: () => void
}

const iconProps = {
  'aria-hidden': true,
  className: cx('yarl__icon', css({ display: 'block', pointerEvents: 'none' })),
  focusable: false,
  strokeWidth: 1.6,
} as const

function CloseControl() {
  const { close } = useController()
  const closingRef = useRef(false)

  const closeOnce = () => {
    if (!closingRef.current) {
      closingRef.current = true
      close()
    }
  }

  return (
    <button
      type='button'
      className='yarl__button'
      aria-label={m.common_labels_close()}
      title={m.common_labels_close()}
      onClick={closeOnce}
      onPointerUp={(event) => {
        // Touch browsers can suppress the compatibility click after a pinch/resize.
        // A release inside the control closes once; a subsequent click is harmless.
        if (event.pointerType !== 'touch') return

        const rect = event.currentTarget.getBoundingClientRect()
        if (
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
        )
          closeOnce()
      }}
    >
      <XIcon {...iconProps} />
    </button>
  )
}

function trapFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== 'Tab') return

  const controls = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')].filter(
    (button) => button.offsetParent !== null,
  )
  if (controls.length === 0) return

  event.preventDefault()
  event.stopPropagation()

  const current = controls.indexOf(document.activeElement as HTMLButtonElement)
  let next = (current + (event.shiftKey ? -1 : 1) + controls.length) % controls.length
  if (current === -1) next = event.shiftKey ? controls.length - 1 : 0

  controls[next]?.focus({ preventScroll: true })
}

export default function MdxLightbox(props: MdxLightboxProps) {
  const { images, index, close } = props

  const reduced = useReducedMotion()

  return (
    <Lightbox
      open
      close={close}
      index={index}
      slides={images}
      plugins={[Zoom]}
      className='mdx-lightbox'
      portal={{ container: { onKeyDownCapture: trapFocus } }}
      controller={{ closeOnEscape: true, closeOnBackdropClick: false }}
      carousel={{ finite: true, preload: 1, padding: '0px', imageFit: 'contain' }}
      zoom={{ maxZoomPixelRatio: 1, zoomInMultiplier: 1.5, doubleClickMaxStops: 2 }}
      animation={{ fade: reduced ? 0 : 160, swipe: reduced ? 0 : 220, zoom: reduced ? 0 : 180 }}
      labels={{
        Lightbox: m.blog_image_viewer_images(),
        Close: m.common_labels_close(),
        Previous: m.blog_image_viewer_previous(),
        Next: m.blog_image_viewer_next(),
        'Zoom in': m.blog_image_viewer_zoom_in(),
        'Zoom out': m.blog_image_viewer_zoom_out(),
      }}
      render={{
        buttonClose: () => <CloseControl key='close' />,
        iconPrev: () => <ChevronLeftIcon {...iconProps} />,
        iconNext: () => <ChevronRightIcon {...iconProps} />,
        iconZoomIn: () => <ZoomInIcon {...iconProps} />,
        iconZoomOut: () => <ZoomOutIcon {...iconProps} />,
        iconError: () => <span className={css({ color: 'copy', lineHeight: 'body' })}>{m.common_error()}</span>,
        slideFooter: ({ slide }) =>
          slide.alt ? (
            <div
              className={css({
                insetInline: '20',
                position: 'absolute',
                bottom: '[max(2rem, env(safe-area-inset-bottom))]',
                width: 'fit',
                marginInline: 'auto',
                paddingInline: '2.5',
                paddingBlock: '1',
                color: 'copy',
                textAlign: 'center',
                backgroundColor: 'background/95',
                overflowWrap: 'anywhere',
                pointerEvents: 'none',
                md: { bottom: '[max(1.25rem, env(safe-area-inset-bottom))]' },
              })}
            >
              {slide.alt}
            </div>
          ) : null,
        ...(images.length < 2 ? { buttonPrev: () => null, buttonNext: () => null } : {}),
      }}
    />
  )
}
