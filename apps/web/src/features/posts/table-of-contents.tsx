import type { TOC } from '@nelsonlaidev/mdx'

import { cn } from '@nelsonlaidev/ui/cn'
import { ListIcon } from 'lucide-react'
import { useEffect } from 'react'

import { m } from '@/paraglide/messages'

type TableOfContentsProps = {
  toc: TOC[]
  active?: string
  percent: number
  onSelect?: (heading: HTMLElement) => void
}

export function TableOfContents(props: TableOfContentsProps) {
  const { toc, active, percent, onSelect } = props

  useEffect(() => {
    if (onSelect || !active) return
    const outline = document.querySelector('#reader-outline')
    const link = outline?.querySelector('[aria-current="location"]')
    if (!outline || !link) return

    const bounds = outline.getBoundingClientRect()
    const item = link.getBoundingClientRect()
    if (item.top < bounds.top) outline.scrollTop += item.top - bounds.top
    else if (item.bottom > bounds.bottom) outline.scrollTop += item.bottom - bounds.bottom
  }, [active, onSelect])

  return (
    <div>
      {!onSelect && (
        <div className='mb-[1.16rem] flex h-8 items-center gap-[.65rem] font-heading tracking-tight'>
          <ListIcon aria-hidden='true' className='size-[1.1rem]' />
          {m.blog_outline()}
          <span className='ml-auto font-mono text-sm font-normal text-muted-foreground'>{percent}%</span>
        </div>
      )}
      <nav
        aria-label={m.blog_outline()}
        className={cn('grid grid-cols-1 border-l', onSelect ? 'max-[801px]:ml-0.75' : 'mb-[1.6rem]')}
      >
        {toc.map((item) => (
          <a
            key={item.url}
            href={`#${encodeURIComponent(item.url)}`}
            aria-current={active === item.url ? 'location' : undefined}
            className={cn(
              'relative py-[.51rem] pl-[1.1rem] text-control leading-[1.42] tracking-[-.014em] text-copy hover:text-foreground focus-visible:-outline-offset-2',
              'aria-[current=location]:text-foreground aria-[current=location]:before:absolute aria-[current=location]:before:inset-y-0.5 aria-[current=location]:before:-left-0.5 aria-[current=location]:before:w-0.75 aria-[current=location]:before:rounded-sm aria-[current=location]:before:bg-orange',
              onSelect &&
                'py-[.7rem] text-base leading-[1.42] max-[801px]:min-h-11 max-[801px]:py-[.78rem] max-[801px]:pl-4',
              item.depth === 3 && 'pl-[1.7rem] text-[.9em]',
              item.depth >= 4 && 'pl-9',
            )}
            onClick={(event) => {
              if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return
              const heading = document.querySelector<HTMLElement>(`#${CSS.escape(item.url)}`)
              if (!heading) return

              if (onSelect) {
                event.preventDefault()
                onSelect(heading)
                return
              }

              heading.tabIndex = -1
              heading.focus({ preventScroll: true })
            }}
          >
            {item.title}
          </a>
        ))}
      </nav>
    </div>
  )
}
