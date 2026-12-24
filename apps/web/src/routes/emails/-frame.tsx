import { toast } from '@detent/ui/components/toast'
import { css } from '@detent/ui/css'
import { useEffect, useRef, useState } from 'react'

import { m } from '@/paraglide/messages'

type EmailFrameProps = {
  html: string
  subject: string
  dark: boolean
  images: boolean
}

export function EmailFrame(props: EmailFrameProps) {
  const { dark, html, images, subject } = props
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [width, setWidth] = useState<number>()

  // Only the static template rendered by the server can supply this document.
  const themed = html.replaceAll('@media (prefers-color-scheme: dark)', dark ? '@media all' : '@media not all')
  const source = images
    ? themed
    : themed.replace('</head>', '<style>img,.portrait,.unit{display:none!important}</style></head>')

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return

    let links: AbortController | undefined
    let resize = 0
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return

      // Writing to the parent during an iframe resize can retrigger WebKit's observer.
      cancelAnimationFrame(resize)
      resize = requestAnimationFrame(() => {
        const bounds = entry.target.getBoundingClientRect()
        const height = `${Math.ceil(bounds.height)}px`
        if (frame.style.height !== height) frame.style.height = height
        setWidth(Math.round(bounds.width))
      })
    })

    function inspect() {
      const doc = frame?.contentDocument
      const sheet = doc?.querySelector('.sheet')
      if (!doc || !sheet) return

      if (!images) for (const image of doc.querySelectorAll('img')) image.remove()

      cancelAnimationFrame(resize)
      observer.disconnect()
      observer.observe(sheet)

      // The iframe gets a new document whenever the template or appearance changes.
      links?.abort()
      links = new AbortController()

      const previewLink = (event: MouseEvent) => {
        if (!doc.defaultView || !(event.target instanceof doc.defaultView.Element)) return

        const link = event.target.closest('a')
        if (!link || event.button > 1) return

        event.preventDefault()
        toast.add({ title: `${m.email_preview()} · ${link.textContent.trim()}` })
      }

      doc.addEventListener('click', previewLink, { signal: links.signal })
      doc.addEventListener('auxclick', previewLink, { signal: links.signal })
    }

    frame.addEventListener('load', inspect)
    inspect()

    return () => {
      cancelAnimationFrame(resize)
      observer.disconnect()
      links?.abort()
      frame.removeEventListener('load', inspect)
    }
  }, [images])

  return (
    <>
      <div
        className={css({
          borderRadius: '[15px]',
          width: '[min(100%, var(--paper-width))]',
          marginInline: 'auto',
          backgroundColor: 'white',
          boxShadow: '[0 13px 32px -13px #17171f1c, 0 3px 7px #19191f08, 0 0 0 1px #11111812]',
          overflow: 'hidden',
          ':where(.group)[data-paper=dark] &': {
            backgroundColor: 'emailPreview.paper',
            boxShadow: '[0 12px 36px #0002, 0 0 0 1px #ffffff17]',
          },
        })}
      >
        <iframe
          ref={frameRef}
          className={css({ display: 'block', borderWidth: '0px', width: 'full', height: '[40.625rem]' })}
          title={subject}
          srcDoc={source}
          sandbox='allow-same-origin'
        />
      </div>
      <div
        className={css({
          display: 'flex',
          gap: '3',
          alignItems: 'center',
          width: '[min(100%, var(--paper-width))]',
          marginInline: 'auto',
          marginTop: '4.5',
          color: 'muted-foreground',
          fontFamily: 'mono',
          fontSize: '[.8rem]',
          fontWeight: 'normal',
          letterSpacing: 'heading',
          lineHeight: '[1.5]',
          ':where(.group)[data-paper=dark] &': { color: 'emailPreview.caption' },
          '@media (width < 901px)': { display: 'none' },
          '& > span': {
            position: 'relative',
            flex: '1',
            height: 'px',
            backgroundColor: 'currentColor',
            opacity: 0.37,
            _before: {
              position: 'absolute',
              top: '-1',
              width: 'px',
              height: '2.25',
              backgroundColor: 'currentColor',
              content: '""',
            },
          },
        })}
      >
        <span className={css({ _before: { left: '0', content: '""' } })} />
        <output>{width ? `${width} px` : ''}</output>
        <span className={css({ _before: { right: '0', content: '""' } })} />
      </div>
    </>
  )
}
