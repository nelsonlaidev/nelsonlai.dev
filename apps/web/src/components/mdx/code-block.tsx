import { ScrollArea } from '@detent/ui/components/scroll-area'
import { css, cx } from '@detent/ui/css'
import { useHydrated } from '@tanstack/react-router'
import { CheckIcon, CopyIcon, WrapTextIcon } from 'lucide-react'
import fileIcon from 'material-icon-theme/icons/file.svg?no-inline'
import mergeRefs from 'merge-refs'
import { useEffect, useRef, useState } from 'react'
import languageIcons from 'virtual:language-icons'

import { useCopyFeedback } from '@/hooks/use-copy-feedback'
import { m } from '@/paraglide/messages'

import { mediaFigure } from './figure-styles'

type CodeBlockProps = React.ComponentProps<'pre'> & {
  'data-lang'?: string
  figureClassName?: string
  scrollAreaClassName?: string
}

export function CodeBlock(props: CodeBlockProps) {
  const { children, title, 'data-lang': lang, figureClassName, scrollAreaClassName, ref, ...rest } = props
  const hydrated = useHydrated()
  const preRef = useRef<HTMLPreElement>(null)
  const { copied, copy, showHint, inputProps } = useCopyFeedback(m.blog_code_copied())
  const [wrapped, setWrapped] = useState(false)

  useEffect(() => {
    const pre = preRef.current
    if (!pre || !wrapped) return

    for (const line of pre.querySelectorAll<HTMLElement>('.line')) {
      const indent = /^\s*/.exec(line.textContent)?.[0]?.replaceAll('\t', '  ').length ?? 0
      line.style.setProperty('--indent', `${Math.min(12, indent + 2)}ch`)
    }
  }, [children, wrapped])

  const button = css({
    display: 'grid',
    flexShrink: '0',
    borderRadius: 'lg',
    boxSize: '11',
    placeItems: 'center',
    _hover: { color: 'white', backgroundColor: 'white/11' },
    _motionSafe: { _active: { translate: '[0 1px]' } },
    _pressed: { color: 'code.pressed', backgroundColor: 'white/11' },
    '@media (hover: hover)': { '&[aria-pressed=true]:hover': { color: 'white' } },
    '& > svg': { boxSize: '[1.05rem]' },
    _mobile: { '& > svg': { boxSize: '[18px]' } },
    _desktop: { boxSize: '[2.3rem]' },
  })

  return (
    <figure
      className={cx(
        mediaFigure,
        css({
          position: 'relative',
          borderColor: 'white/8',
          borderWidth: '1px',
          color: 'code.foreground',
          fontSize: 'sm',
          lineHeight: 'sm',
          backgroundColor: 'code.background',
        }),
        figureClassName,
      )}
    >
      <figcaption
        className={css({
          display: 'flex',
          gap: '1',
          alignItems: 'center',
          borderColor: 'white/8',
          borderBottomWidth: '1px',
          paddingBlock: '[.35rem]',
          paddingLeft: '5',
          paddingRight: '[.55rem]',
          color: 'code.caption',
          fontFamily: 'mono',
          fontSize: '[.88rem]',
          letterSpacing: 'label',
          lineHeight: 'normal',
          backgroundColor: 'code.header',
          _mobile: {
            gap: '0.5',
            paddingBlock: '0.75',
            paddingLeft: '3.5',
            paddingRight: '1.5',
            fontSize: '[clamp(.75rem, 3.5vw, .875rem)]',
          },
        })}
      >
        <img
          src={languageIcons.get(lang?.toLowerCase() ?? '') ?? fileIcon}
          alt=''
          className={css({ flexShrink: '0', boxSize: '5', marginRight: '[.4rem]', _mobile: { marginRight: '1.75' } })}
        />
        <span className={css({ flex: '1', truncate: true })}>{title ?? lang}</span>
        <button
          type='button'
          className={button}
          disabled={!hydrated}
          aria-label={m.blog_wrap_code()}
          title={m.blog_wrap_code()}
          aria-pressed={wrapped}
          onClick={() => {
            setWrapped(!wrapped)
          }}
        >
          <WrapTextIcon aria-hidden='true' />
        </button>
        <button
          type='button'
          className={cx(button, css({ position: 'relative' }))}
          disabled={!hydrated}
          aria-label={copied ? m.blog_code_copied() : m.common_aria_labels_copy_code()}
          {...inputProps}
          onClick={() => {
            if (preRef.current) void copy(preRef.current.textContent)
          }}
        >
          <span aria-hidden='true' data-copy-hint='' data-visible={showHint}>
            {copied ? m.blog_code_copied() : m.common_aria_labels_copy_code()}
          </span>
          {copied ? <CheckIcon aria-hidden='true' /> : <CopyIcon aria-hidden='true' />}
        </button>
      </figcaption>
      <ScrollArea
        overflowEdgeThreshold={1}
        className={cx(
          css({ '& [data-slot=scroll-area-viewport]': { overscrollBehaviorX: 'contain' } }),
          scrollAreaClassName,
        )}
      >
        <pre ref={mergeRefs(preRef, ref)} data-lang={lang} data-wrapped={wrapped} {...rest}>
          {children}
        </pre>
      </ScrollArea>
    </figure>
  )
}
