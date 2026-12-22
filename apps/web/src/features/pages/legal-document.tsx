import type { Page } from 'content-collections'

import { Link } from '@tanstack/react-router'
import { cn } from 'cn'
import { ArrowRightIcon, ChevronDownIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { copyText } from '@/components/clipboard'
import { Mdx } from '@/components/mdx'
import { m } from '@/paraglide/messages'

import { infoPage, infoTitle } from './info-layout'

const legalComponents = {
  h2: (props: React.ComponentProps<'h2'>) => (
    <h2 id={props.id}>
      <a
        href={`#${props.id}`}
        onClick={async (event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          const url = event.currentTarget.href

          await copyText(url, m.common_copied())
        }}
      >
        {props.children}
      </a>
    </h2>
  ),
  h3: 'h3',
  h4: 'h4',
} as const

export function LegalDocument(props: { page: Page }) {
  const { page } = props
  const headings = page.toc.filter((item) => item.depth === 2)
  const [current, setCurrent] = useState(headings[0]?.url)

  const asideRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const list = asideRef.current?.querySelector('nav')
    if (!list) return

    const header = document.querySelector('header')
    const nodes = [...document.querySelectorAll('main article h2')]
    const links = list.querySelectorAll('a')
    let frame = 0
    let active = -1

    function update() {
      frame = 0

      const line = (header?.offsetHeight ?? 0) + 65
      const atEnd = globalThis.scrollY + globalThis.innerHeight >= document.documentElement.scrollHeight - 2
      const index = atEnd
        ? nodes.length - 1
        : Math.max(
            0,
            nodes.findLastIndex((el) => el.getBoundingClientRect().top <= line),
          )
      const link = links[index]
      if (!link || !list || index === active) return

      active = index
      setCurrent(nodes[index]?.id)
      if (link.offsetTop < list.scrollTop || link.offsetTop + link.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = Math.max(0, link.offsetTop - 40)
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    globalThis.addEventListener('scroll', schedule, { passive: true })
    globalThis.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      globalThis.removeEventListener('scroll', schedule)
      globalThis.removeEventListener('resize', schedule)
    }
  }, [page.toc])

  const active = page.slug === 'terms'
  const switchLink =
    'grid place-items-center rounded-[9px] border border-transparent px-[.94rem] py-[.64rem] text-center text-[.93rem]/[1.26] font-[510] text-link aria-[current=page]:border-border aria-[current=page]:bg-popover aria-[current=page]:text-foreground aria-[current=page]:shadow-[0_2px_3px_#1010140c,0_1px_1px_#1010140a] motion-safe:transition-[color,background-color,border-color,scale] motion-safe:duration-(--small) motion-safe:active:scale-[.968] motion-safe:active:duration-(--tap) hover:text-foreground max-[1001px]:px-[.66rem] max-[801px]:min-h-[2.36rem] max-[801px]:text-[.86rem]'

  const outline = (
    <nav
      aria-label={m.blog_on_this_page()}
      className='relative mt-4 grid max-h-[calc(100svh-var(--bar)-8rem)] scrollbar-thin overflow-auto p-1 max-[801px]:mt-0 max-[801px]:mb-3 max-[801px]:max-h-none'
    >
      {headings.map((item, i) => (
        <a
          href={`#${encodeURIComponent(item.url)}`}
          key={item.url}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            const details = event.currentTarget.closest('details')
            if (details) details.open = false
          }}
          aria-current={item.url === current ? 'location' : undefined}
          className={cn(
            'flex items-baseline gap-[1.1em] py-[.52em] text-[.94rem]/[1.36] wrap-anywhere text-muted-foreground hover:text-foreground',
            'aria-[current=location]:text-foreground',
            'aria-[current=location]:[&_span]:text-signal-ink',
          )}
        >
          <span className='shrink-0 font-mono text-[.8rem]/[1.4] font-[440] tracking-normal text-muted-foreground'>
            {String(i + 1).padStart(2, '0')}
          </span>
          {item.title}
        </a>
      ))}
    </nav>
  )

  return (
    <div className={cn(infoPage, 'pb-24 max-[801px]:pb-14')}>
      <div
        className={cn(
          'relative grid grid-cols-[1fr_auto] items-center gap-x-8 gap-y-[1.2rem] border-b pb-[clamp(2rem,4vw,3.3rem)] after:absolute after:-bottom-1.5 after:left-0 after:h-2.75 after:w-px after:bg-muted-foreground',
          'max-[801px]:flex max-[801px]:flex-col max-[801px]:items-start max-[801px]:gap-[1.1rem] max-[801px]:border-none max-[801px]:pb-[1.65rem] max-[801px]:after:hidden',
        )}
      >
        <h1
          className={cn(
            infoTitle,
            'text-[clamp(3.3rem,5.9vw,5.45rem)] leading-[1.08] max-[801px]:text-[clamp(2.55rem,11.6vw,4.1rem)]',
          )}
        >
          {page.title}
        </h1>
        <div
          className={cn(
            'flex items-center gap-[.54em] font-mono text-[.87rem]/[1.45] text-muted-foreground before:mr-[.45em] before:h-[.73em] before:w-[3.1rem] max-[801px]:text-[.77rem] max-[801px]:before:w-8',
            'before:bg-[repeating-linear-gradient(110deg,transparent_0_3px,currentColor_3px_4.5px,transparent_4.5px_6px)]',
            'before:opacity-60',
          )}
        >
          {m.common_updated()}
          <time dateTime={page.updatedAt}>
            {new Date(page.updatedAt).toLocaleDateString(page.locale, {
              timeZone: 'Asia/Hong_Kong',
              dateStyle: 'long',
            })}
          </time>
        </div>
        <nav
          aria-label={`${m.common_labels_privacy()} · ${m.common_labels_terms()}`}
          className='col-start-2 row-start-1 flex gap-0.5 rounded-xl bg-muted p-1 max-[801px]:order-first max-[801px]:mb-[.6rem]'
        >
          <Link to='/privacy' className={switchLink}>
            {m.common_labels_privacy()}
          </Link>
          <Link to='/terms' className={switchLink}>
            {m.common_labels_terms()}
          </Link>
        </nav>
      </div>

      <div className='mt-12 grid grid-cols-[24%_minmax(0,45rem)] items-start gap-[8%] max-[1001px]:grid-cols-[27%_1fr] max-[1001px]:gap-[5%] max-[801px]:mt-0 max-[801px]:block'>
        <aside ref={asideRef} className='sticky top-[calc(var(--bar)+2.5rem)] max-[801px]:hidden'>
          <p className='font-[570]'>{m.blog_on_this_page()}</p>
          {outline}
        </aside>

        <details className='group mb-[1.65rem] border-y min-[801px]:hidden'>
          <summary className='flex cursor-pointer items-center justify-between py-[.96rem] font-[570]'>
            {m.blog_on_this_page()}
            <ChevronDownIcon aria-hidden='true' size={18} className='group-open:rotate-180' />
          </summary>
          {outline}
        </details>

        <article className='min-w-0 [counter-reset:chapter]'>
          <Mdx
            unstyled
            code={page.code}
            components={legalComponents}
            className={cn(
              'text-[1.11rem] leading-[1.78] tracking-[-.012em] wrap-anywhere text-[color-mix(in_srgb,var(--ink)_84%,var(--bg))] max-[801px]:text-[1.04rem]',
              '[:lang(zh),:lang(ja)]:leading-[1.93] [:lang(zh),:lang(ja)]:tracking-[.012em]',
              '[&_:is(p,ul)]:mb-[1em] [&_:is(strong,h2,h3,h4)]:font-[600] [&_:is(strong,h2,h3,h4)]:text-foreground',
              '[&_h2]:mt-[1.8em] [&_h2]:mb-[.85em] [&_h2]:flex [&_h2]:scroll-mt-8 [&_h2]:items-baseline [&_h2]:gap-[.6em] [&_h2]:text-[1.65em] [&_h2]:leading-[1.22] [&_h2]:tracking-[-.034em]',
              '[&_h2]:[counter-increment:chapter] [&_h2]:before:shrink-0 [&_h2]:before:translate-y-[-0.24em]',
              '[&_h2]:before:bg-[linear-gradient(var(--orange),var(--orange))] [&_h2]:before:bg-size-[.36rem_.36rem]',
              '[&_h2]:before:bg-left [&_h2]:before:bg-no-repeat [&_h2]:before:pl-[calc(.36rem+.7em)] [&_h2]:before:font-mono',
              '[&_h2]:before:text-[.8rem]/[1.4] [&_h2]:before:font-[440] [&_h2]:before:tracking-normal [&_h2]:before:text-muted-foreground',
              '[&_h2]:before:content-[counter(chapter,decimal-leading-zero)] max-[801px]:[&_h2]:text-[1.42em]',
              '[&_h2_a]:relative [&_h2_a]:after:absolute [&_h2_a]:after:bottom-[.04em] [&_h2_a]:after:pl-[.35em] [&_h2_a]:after:font-mono [&_h2_a]:after:text-[.8em] [&_h2_a]:after:font-normal [&_h2_a]:after:text-signal-ink min-[801px]:[&_h2_a:is(:hover,:focus-visible)]:after:content-["#"]',
              '[&_h3]:mt-[1.45em] [&_h3]:mb-[.55em] [&_h3]:text-[1.31em] [&_h3]:tracking-[-.024em]',
              '[&_h4]:mt-[1.3em] [&_h4]:mb-[.4em] [&_h4]:text-[1.09em]',
              '[&_li]:my-[.68em] [&_li]:pl-[.26em] [&_li]:marker:text-[.85em] [&_li]:marker:text-muted-foreground [&_li_p]:mt-[.6em] [&_li>p:first-child:has(+p)]:mb-0 [&_ul]:list-disc [&_ul]:pl-[1.24em]',
              '[&_:is(p,li)_a]:underline [&_:is(p,li)_a]:underline-offset-[.22em]',
            )}
          />
          <Link
            to={active ? '/privacy' : '/terms'}
            className={cn(
              'mt-12 flex items-center justify-between border-t pt-6 text-[1.11rem] leading-[1.78] font-[540] tracking-[-.012em] max-[801px]:text-[1.04rem]',
              'in-[:is(:lang(zh),:lang(ja))]:leading-[1.93] in-[:is(:lang(zh),:lang(ja))]:tracking-normal',
              'hover:[&_svg]:text-signal-ink motion-safe:[&_svg]:transition-[translate,color] motion-safe:[&_svg]:duration-(--surface-duration) motion-safe:[&_svg]:ease-(--motion-out)',
              'motion-safe:hover:[&_svg]:translate-x-0.75 motion-safe:focus-visible:[&_svg]:translate-x-0.75',
            )}
          >
            {active ? m.common_labels_privacy() : m.common_labels_terms()}
            <ArrowRightIcon aria-hidden='true' className='size-[1.4rem]' />
          </Link>
        </article>
      </div>
    </div>
  )
}
