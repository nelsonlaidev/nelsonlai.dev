import type { TOC } from '@detent/mdx'

import { css } from '@detent/ui/css'
import { ListIcon } from 'lucide-react'

import { m } from '@/paraglide/messages'

type TableOfContentsProps = {
  toc: TOC[]
  active?: string
  percent: number
  onSelect?: (heading: HTMLElement | null) => void
}

export function TableOfContents(props: TableOfContentsProps) {
  const { toc, active, percent, onSelect } = props

  return (
    <div>
      {!onSelect && (
        <div
          className={css({
            display: 'flex',
            gap: '[.65rem]',
            alignItems: 'center',
            height: '8',
            marginBottom: '[1.16rem]',
            fontWeight: 'heading',
            letterSpacing: 'tight',
          })}
        >
          <ListIcon aria-hidden='true' className={css({ boxSize: '[1.1rem]' })} />
          {m.blog_outline()}
          <span
            className={css({
              marginLeft: 'auto',
              color: 'muted-foreground',
              fontFamily: 'mono',
              fontSize: 'sm',
              fontWeight: 'normal',
              lineHeight: 'sm',
            })}
          >
            {percent}%
          </span>
        </div>
      )}
      <nav
        aria-label={m.blog_outline()}
        className={css(
          { display: 'grid', gridTemplateColumns: 'repeat(1, minmax(0, 1fr))', borderLeftWidth: '1px' },
          onSelect ? { _mobile: { marginLeft: '0.75' } } : { marginBottom: '[1.6rem]' },
        )}
      >
        {toc.map((item) => (
          <a
            key={item.url}
            href={`#${encodeURIComponent(item.url)}`}
            aria-current={active === item.url ? 'location' : undefined}
            className={css(
              {
                position: 'relative',
                paddingBlock: '[.51rem]',
                paddingLeft: '[1.1rem]',
                color: 'copy',
                fontSize: 'control',
                letterSpacing: '[-.014em]',
                lineHeight: '[1.42]',
                _hover: { color: 'foreground' },
                _focusVisible: { outlineOffset: '[-2px]' },
                '&[aria-current=location]': {
                  color: 'foreground',
                  _before: {
                    insetBlock: '0.5',
                    position: 'absolute',
                    left: '-0.5',
                    borderRadius: 'sm',
                    width: '0.75',
                    backgroundColor: 'var(--orange)',
                    content: '""',
                  },
                },
              },
              onSelect && {
                paddingBlock: '[.7rem]',
                fontSize: 'md',
                lineHeight: '[1.42]',
                _mobile: { minHeight: '11', paddingBlock: '[.78rem]', paddingLeft: '4' },
              },
              item.depth === 3 && { paddingLeft: '[1.7rem]', fontSize: '[.9em]', lineHeight: 'body' },
              item.depth >= 4 && { paddingLeft: '9' },
            )}
            onClick={(event) => {
              const heading = document.querySelector<HTMLElement>(`#${CSS.escape(item.url)}`)
              if (onSelect && heading) {
                event.preventDefault()
                onSelect(heading)
                return
              }

              if (heading) {
                heading.tabIndex = -1
                heading.focus({ preventScroll: true })
              }
            }}
          >
            {item.title}
          </a>
        ))}
      </nav>
    </div>
  )
}
