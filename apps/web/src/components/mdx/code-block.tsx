import { ScrollArea } from '@detent/ui/components/scroll-area'
import { useHydrated } from '@tanstack/react-router'
import { cn } from 'cn'
import { CheckIcon, CopyIcon, WrapTextIcon } from 'lucide-react'
import fileIcon from 'material-icon-theme/icons/file.svg?no-inline'
import mergeRefs from 'merge-refs'
import { useEffect, useRef, useState } from 'react'
import languageIcons from 'virtual:language-icons'

import { useCopyFeedback } from '@/hooks/use-copy-feedback'
import { m } from '@/paraglide/messages'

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

  const button =
    'grid size-11 shrink-0 place-items-center rounded-lg hover:bg-white/11 hover:text-white motion-safe:active:translate-y-px aria-pressed:bg-white/11 aria-pressed:text-[#ff996c] aria-pressed:hover:text-white [&>svg]:size-[1.05rem] max-[801px]:[&>svg]:size-[18px] min-[801px]:size-[2.3rem]'

  return (
    <figure
      className={cn(
        'not-prose relative mt-7 mb-5 overflow-hidden rounded-[14px] border border-white/8 bg-[#1a1a1e] text-sm text-[#efeff2] max-[801px]:mt-6 max-[801px]:mb-4 max-[801px]:rounded-xl',
        figureClassName,
      )}
    >
      <figcaption className='flex items-center gap-1 border-b border-white/8 bg-[#222226] py-[.35rem] pr-[.55rem] pl-5 font-mono text-[.88rem]/[normal] tracking-[-.02em] text-[#d1d1d5] max-[801px]:gap-0.5 max-[801px]:py-0.75 max-[801px]:pr-1.5 max-[801px]:pl-3.5 max-[801px]:text-[clamp(.75rem,3.5vw,.875rem)]'>
        <img
          src={languageIcons.get(lang?.toLowerCase() ?? '') ?? fileIcon}
          alt=''
          className='mr-[.4rem] size-5 shrink-0 max-[801px]:mr-1.75'
        />
        <span className='flex-1 truncate'>{title ?? lang}</span>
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
          className={cn(button, 'relative')}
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
        className={cn(
          '**:data-[slot=scroll-area-viewport]:overscroll-x-contain',
          scrollAreaClassName,
          wrapped && '[&_[data-slot=scroll-area-viewport]>div]:block!',
        )}
      >
        <pre ref={mergeRefs(preRef, ref)} data-lang={lang} data-wrapped={wrapped} {...rest}>
          {children}
        </pre>
      </ScrollArea>
    </figure>
  )
}
