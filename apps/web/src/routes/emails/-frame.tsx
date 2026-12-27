import { toast } from '@nelsonlaidev/ui/components/toast'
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
      <div className='mx-auto w-[min(100%,var(--paper-width))] overflow-hidden rounded-[15px] bg-white shadow-[0_13px_32px_-13px_#17171f1c,0_3px_7px_#19191f08,0_0_0_1px_#11111812] group-data-[paper=dark]:bg-[#18181b] group-data-[paper=dark]:shadow-[0_12px_36px_#0002,0_0_0_1px_#ffffff17]'>
        <iframe
          ref={frameRef}
          className='block h-162.5 w-full border-0'
          title={subject}
          srcDoc={source}
          sandbox='allow-same-origin'
        />
      </div>
      <div className='mx-auto mt-4.5 flex w-[min(100%,var(--paper-width))] items-center gap-3 font-mono text-[.8rem]/[1.5] font-normal tracking-heading text-muted-foreground group-data-[paper=dark]:text-[#bfbfc6] max-[901px]:hidden [&>span]:relative [&>span]:h-px [&>span]:flex-1 [&>span]:bg-current [&>span]:opacity-37 [&>span]:before:absolute [&>span]:before:-top-1 [&>span]:before:h-2.25 [&>span]:before:w-px [&>span]:before:bg-current'>
        <span className='before:left-0' />
        <output>{width ? `${width} px` : ''}</output>
        <span className='before:right-0' />
      </div>
    </>
  )
}
