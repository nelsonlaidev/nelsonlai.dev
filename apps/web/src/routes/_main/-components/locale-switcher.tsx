import {
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@nelsonlaidev/ui/components/dropdown-menu'
import { GlobeIcon } from 'lucide-react'
import { useId, useRef, useState } from 'react'

import { changeLocale, LOCALE_LABELS, LOCALE_OPTIONS } from '@/lib/locales'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export function LocaleSwitcher() {
  const locale = getLocale()
  const listId = useId()
  const triggerRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)

  return (
    <>
      <DropdownMenuItem
        ref={triggerRef}
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        closeOnClick={false}
        onClick={() => {
          setExpanded((open) => !open)
        }}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return
          if (event.key !== 'ArrowRight' && event.key !== 'Enter' && event.key !== ' ') return

          event.preventDefault()
          event.stopPropagation()
          setExpanded(true)

          requestAnimationFrame(() => {
            listRef.current?.querySelector<HTMLElement>('[role=menuitemradio]')?.focus()
          })
        }}
      >
        <GlobeIcon aria-hidden='true' />
        {m.nav_change_language()}
        <small className='ml-auto max-w-[45%] truncate text-[.81rem]/[1.5] font-[420] text-muted-foreground'>
          {LOCALE_LABELS[locale]}
        </small>
      </DropdownMenuItem>
      {expanded && (
        <DropdownMenuRadioGroup
          ref={listRef}
          id={listId}
          className='rounded-lg pb-1 pl-[1.7rem] shadow-[0_7px_28px_#0002,0_1px_3px_#0001]'
          aria-label={m.nav_change_language()}
          value={locale}
          onValueChange={changeLocale}
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return

            const choices = [...event.currentTarget.querySelectorAll<HTMLElement>('[role=menuitemradio]')]
            const first = choices[0]
            const last = choices.at(-1)
            const exit =
              event.key === 'Escape' ||
              event.key === 'ArrowLeft' ||
              (event.key === 'ArrowDown' && event.target === last) ||
              (event.key === 'ArrowUp' && event.target === first)
            if (!exit && event.key !== 'Home' && event.key !== 'End') return

            event.preventDefault()
            event.stopPropagation()

            if (exit) {
              setExpanded(false)
              triggerRef.current?.focus()
              return
            }

            const choice = event.key === 'Home' ? first : last
            choice?.focus()
          }}
        >
          {LOCALE_OPTIONS.map(({ value, label, lang }) => (
            <DropdownMenuRadioItem
              key={value}
              value={value}
              className='min-h-[2.7rem] pl-3 text-[.89rem]'
              closeOnClick
              lang={lang}
              indicator='dot'
            >
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      )}
    </>
  )
}
