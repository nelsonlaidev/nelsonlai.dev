import type { Page } from 'content-collections'

import { css, cx } from '@detent/ui/css'
import { Link } from '@tanstack/react-router'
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
  const switchLink = css({
    display: 'grid',
    borderColor: 'transparent',
    borderRadius: 'control',
    borderWidth: '1px',
    paddingInline: '[.94rem]',
    paddingBlock: '[.64rem]',
    color: 'copy',
    fontSize: '[.93rem]',
    fontWeight: '[510]',
    lineHeight: '[1.26]',
    textAlign: 'center',
    placeItems: 'center',
    '&[aria-current=page]': {
      borderColor: 'border',
      color: 'foreground',
      backgroundColor: 'popover',
      boxShadow: '[0 2px 3px #1010140c, 0 1px 1px #1010140a]',
    },
    _motionSafe: {
      transitionDuration: 'var(--small)',
      transitionProperty: 'color, background-color, border-color, scale',
      transitionTimingFunction: 'default',
      _active: { scale: '[.968]', transitionDuration: 'var(--tap)' },
    },
    _hover: { color: 'foreground' },
    '@media (width < 1001px)': { paddingInline: '[.66rem]' },
    _mobile: { minHeight: '[2.36rem]', fontSize: '[.86rem]' },
  })

  const outline = (
    <nav
      aria-label={m.blog_on_this_page()}
      className={css({
        display: 'grid',
        position: 'relative',
        maxHeight: '[calc(100svh - var(--bar) - 8rem)]',
        marginTop: '4',
        padding: '1',
        overflow: 'auto',
        scrollbarWidth: 'thin',
        _mobile: { maxHeight: '[none]', marginBottom: '3', marginTop: '0' },
      })}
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
          className={css({
            display: 'flex',
            gap: '[1.1em]',
            alignItems: 'baseline',
            paddingBlock: '[.52em]',
            color: 'muted-foreground',
            fontSize: '[.94rem]',
            lineHeight: '[1.36]',
            overflowWrap: 'anywhere',
            _hover: { color: 'foreground' },
            '&[aria-current=location]': { color: 'foreground' },
            '&[aria-current=location] span': { color: 'signal-ink' },
          })}
        >
          <span
            className={css({
              flexShrink: '0',
              color: 'muted-foreground',
              fontFamily: 'mono',
              fontSize: '[.8rem]',
              fontWeight: '[440]',
              letterSpacing: 'normal',
              lineHeight: 'control',
            })}
          >
            {String(i + 1).padStart(2, '0')}
          </span>
          {item.title}
        </a>
      ))}
    </nav>
  )

  return (
    <div className={cx(infoPage, css({ paddingBottom: '24', _mobile: { paddingBottom: '14' } }))}>
      <div
        className={css({
          display: 'grid',
          position: 'relative',
          alignItems: 'center',
          columnGap: '8',
          gridTemplateColumns: '1fr auto',
          rowGap: '[1.2rem]',
          borderBottomWidth: '1px',
          paddingBottom: '[clamp(2rem, 4vw, 3.3rem)]',
          _after: {
            position: 'absolute',
            bottom: '-1.5',
            left: '0',
            width: 'px',
            height: '2.75',
            backgroundColor: 'muted-foreground',
            content: '""',
          },
          _mobile: {
            display: 'flex',
            gap: '[1.1rem]',
            alignItems: 'flex-start',
            flexDirection: 'column',
            paddingBottom: '[1.65rem]',
            borderStyle: 'none',
            _after: { display: 'none', content: '""' },
          },
        })}
      >
        <h1
          className={css(infoTitle, {
            fontSize: '[clamp(3.3rem, 5.9vw, 5.45rem)]',
            lineHeight: '[1.08]',
            _mobile: { fontSize: '[clamp(2.55rem, 11.6vw, 4.1rem)]' },
          })}
        >
          {page.title}
        </h1>
        <div
          className={css({
            display: 'flex',
            gap: '[.54em]',
            alignItems: 'center',
            color: 'muted-foreground',
            fontFamily: 'mono',
            fontSize: '[.87rem]',
            lineHeight: 'compact',
            _before: {
              width: '[3.1rem]',
              height: '[.73em]',
              marginRight: '[.45em]',
              backgroundImage:
                '[repeating-linear-gradient(110deg, transparent 0 3px, currentColor 3px 4.5px, transparent 4.5px 6px)]',
              opacity: 0.6,
              content: '""',
            },
            _mobile: { fontSize: '[.77rem]', _before: { width: '8', content: '""' } },
          })}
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
          className={css({
            display: 'flex',
            gap: '0.5',
            gridColumnStart: '2',
            borderRadius: 'xl',
            padding: '1',
            backgroundColor: 'muted',
            gridRowStart: '1',
            _mobile: { marginBottom: '[.6rem]', order: -9999 },
          })}
        >
          <Link to='/privacy' className={switchLink}>
            {m.common_labels_privacy()}
          </Link>
          <Link to='/terms' className={switchLink}>
            {m.common_labels_terms()}
          </Link>
        </nav>
      </div>

      <div
        className={css({
          display: 'grid',
          gap: '[8%]',
          alignItems: 'flex-start',
          gridTemplateColumns: '24% minmax(0, 45rem)',
          marginTop: '12',
          '@media (width < 1001px)': { gap: '[5%]', gridTemplateColumns: '27% 1fr' },
          _mobile: { display: 'block', marginTop: '0' },
        })}
      >
        <aside
          ref={asideRef}
          className={css({ position: 'sticky', top: '[calc(var(--bar) + 2.5rem)]', _mobile: { display: 'none' } })}
        >
          <p className={css({ fontWeight: 'heading' })}>{m.blog_on_this_page()}</p>
          {outline}
        </aside>

        <details
          className={cx(
            'group',
            css({ borderBlockWidth: '1px', marginBottom: '[1.65rem]', _desktop: { display: 'none' } }),
          )}
        >
          <summary
            className={css({
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBlock: '[.96rem]',
              fontWeight: 'heading',
            })}
          >
            {m.blog_on_this_page()}
            <ChevronDownIcon
              aria-hidden='true'
              size={18}
              className={css({ ':where(.group):is([open], :popover-open, :open) &': { rotate: '[180deg]' } })}
            />
          </summary>
          {outline}
        </details>

        <article className={css({ minWidth: '0', counterReset: 'chapter' })}>
          <Mdx
            unstyled
            code={page.code}
            components={legalComponents}
            className={css({
              color: '[color-mix(in srgb, {colors.foreground} 84%, {colors.background})]',
              fontSize: '[1.11rem]',
              letterSpacing: 'control',
              lineHeight: 'reading',
              overflowWrap: 'anywhere',
              _mobile: { fontSize: '[1.04rem]', '& h2': { fontSize: '[1.42em]' } },
              '&:is(:lang(zh), :lang(ja))': { letterSpacing: '[.012em]', lineHeight: '[1.93]' },
              '& :is(p, ul)': { marginBottom: '[1em]' },
              '& :is(strong, h2, h3, h4)': { color: 'foreground', fontWeight: 'strong' },
              '& h2': {
                display: 'flex',
                gap: '[.6em]',
                alignItems: 'baseline',
                marginBottom: '[.85em]',
                marginTop: '[1.8em]',
                fontSize: '[1.65em]',
                letterSpacing: '[-.034em]',
                lineHeight: 'heading',
                scrollMarginTop: '8',
                counterIncrement: 'chapter',
                _before: {
                  translate: '[0 -0.24em]',
                  flexShrink: '0',
                  paddingLeft: '[calc(.36rem + .7em)]',
                  color: 'muted-foreground',
                  fontFamily: 'mono',
                  fontSize: '[.8rem]',
                  fontWeight: '[440]',
                  letterSpacing: 'normal',
                  lineHeight: 'control',
                  backgroundPosition: 'left',
                  backgroundImage: '[linear-gradient(var(--orange), var(--orange))]',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '.36rem .36rem',
                  content: 'counter(chapter, decimal-leading-zero)',
                },
              },
              '& h2 a': {
                position: 'relative',
                _after: {
                  position: 'absolute',
                  bottom: '[.04em]',
                  paddingLeft: '[.35em]',
                  color: 'signal-ink',
                  fontFamily: 'mono',
                  fontSize: '[.8em]',
                  fontWeight: 'normal',
                  content: '""',
                },
              },
              _desktop: { '& h2 a:is(:hover, :focus-visible)': { _after: { content: '"#"' } } },
              '& h3': {
                marginBottom: '[.55em]',
                marginTop: '[1.45em]',
                fontSize: '[1.31em]',
                letterSpacing: '[-.024em]',
              },
              '& h4': { marginBottom: '[.4em]', marginTop: '[1.3em]', fontSize: '[1.09em]' },
              '& li': { marginBlock: '[.68em]', paddingLeft: '[.26em]' },
              '& li::marker': { color: 'muted-foreground', fontSize: '[.85em]' },
              '& li p': { marginTop: '[.6em]' },
              '& li > p:first-child:has(+ p)': { marginBottom: '0' },
              '& ul': { paddingLeft: '[1.24em]', listStyleType: 'disc' },
              '& :is(p, li) a': { textUnderlineOffset: '.22em', textDecorationLine: 'underline' },
            })}
          />
          <Link
            to={active ? '/privacy' : '/terms'}
            className={css({
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTopWidth: '1px',
              marginTop: '12',
              paddingTop: '6',
              fontSize: '[1.11rem]',
              fontWeight: '[540]',
              letterSpacing: 'control',
              lineHeight: 'reading',
              _mobile: { fontSize: '[1.04rem]' },
              _cjk: { letterSpacing: 'normal', lineHeight: '[1.93]' },
              _hover: { '& svg': { color: 'signal-ink' } },
              _motionSafe: {
                '& svg': {
                  transitionDuration: 'var(--surface-duration)',
                  transitionProperty: 'translate, color',
                  transitionTimingFunction: 'var(--motion-out)',
                },
                _hover: { '& svg': { translate: '[0.1875rem 0]' } },
                '&:focus-visible svg': { translate: '[0.1875rem 0]' },
              },
            })}
          >
            {active ? m.common_labels_privacy() : m.common_labels_terms()}
            <ArrowRightIcon aria-hidden='true' className={css({ boxSize: '[1.4rem]' })} />
          </Link>
        </article>
      </div>
    </div>
  )
}
