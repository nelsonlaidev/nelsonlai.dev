import { DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '@detent/ui/components/dropdown-menu'
import { css } from '@detent/ui/css'
import { GlobeIcon } from 'lucide-react'
import { useId, useRef, useState } from 'react'

import { changeLocale, LOCALE_LABELS } from '@/lib/locales'
import { m } from '@/paraglide/messages'
import { getLocale, locales } from '@/paraglide/runtime'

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
        <small
          className={css({
            maxWidth: '[45%]',
            marginLeft: 'auto',
            color: 'muted-foreground',
            fontSize: '[.81rem]',
            fontWeight: '[420]',
            lineHeight: '[1.5]',
            truncate: true,
          })}
        >
          {LOCALE_LABELS[locale]}
        </small>
      </DropdownMenuItem>
      {expanded && (
        <DropdownMenuRadioGroup
          ref={listRef}
          id={listId}
          className={css({
            borderRadius: 'lg',
            paddingBottom: '1',
            paddingLeft: '[1.7rem]',
            boxShadow: 'var(--ui-float)',
          })}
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
          {locales.map((value) => (
            <DropdownMenuRadioItem
              key={value}
              value={value}
              className={css({ minHeight: '[2.7rem]', paddingLeft: '3', fontSize: '[.89rem]' })}
              closeOnClick
              lang={value}
              indicator='dot'
            >
              {LOCALE_LABELS[value]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      )}
    </>
  )
}
