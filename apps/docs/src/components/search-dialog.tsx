import type { SharedProps } from 'fumadocs-ui/contexts/search'

import { DialogContent, DialogTitle } from '@nelsonlaidev/ui/components/dialog'
import { useRouter } from '@tanstack/react-router'
import { useFetchSearch } from 'fumadocs-core/search/client'
import {
  SearchDialog as SearchRoot,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogListItem,
  useSearch,
} from 'fumadocs-ui/components/dialog/search'
import { useEffect, useRef } from 'react'

import { Navigation } from './navigation'

export function SearchDialog(props: SharedProps) {
  const { open, onOpenChange } = props
  const router = useRouter()
  const search = useFetchSearch()

  useEffect(() => {
    if (!open) return

    return router.subscribe('onBeforeNavigate', () => {
      onOpenChange(false)
    })
  }, [open, router, onOpenChange])

  return (
    <SearchRoot {...props} {...search}>
      <SearchContent />
    </SearchRoot>
  )
}

function SearchContent() {
  const { open, search, onSearchChange, data, isLoading, error, onSelect } = useSearch()
  const hasQuery = Boolean(search.trim())
  const showResults = hasQuery && !isLoading && !error
  const inputRef = useRef<HTMLInputElement>(null)
  const submitOnLoadRef = useRef(false)

  useEffect(() => {
    if (!open) {
      submitOnLoadRef.current = false
      if (search) onSearchChange('')
      return
    }

    if (isLoading || !submitOnLoadRef.current) return

    submitOnLoadRef.current = false
    const first = data?.items[0]
    const item = first?.type === 'table' ? first.rows[0] : first

    if (item && !error) onSelect(item)
  }, [open, search, onSearchChange, data, error, isLoading, onSelect])

  return (
    <DialogContent id='fd-search-dialog-content' initialFocus={inputRef} className='gap-4' aria-describedby={undefined}>
      <DialogTitle>Search documentation</DialogTitle>
      <SearchDialogInput
        ref={inputRef}
        type='search'
        aria-label='Search pages'
        aria-controls={showResults ? 'fd-search-list' : undefined}
        placeholder='Find a component or guide…'
        className='detent-control h-10 w-full min-w-0 flex-none rounded-lg border border-input bg-panel px-3 text-base placeholder:text-muted-foreground hover:border-foreground/35 focus-visible:outline-2 focus-visible:outline-ring md:text-sm'
        onChange={(event) => {
          submitOnLoadRef.current = false
          onSearchChange(event.target.value)
        }}
        onKeyDown={(event) => {
          if (isLoading && event.key === 'Enter' && !event.nativeEvent.isComposing) submitOnLoadRef.current = true
        }}
      />
      <div className='h-[min(50dvh,28rem)] overflow-y-auto p-1'>
        {!hasQuery && <Navigation />}
        {hasQuery && isLoading && <output className='text-copy'>Searching…</output>}
        {hasQuery && !isLoading && error && (
          <p role='alert' className='text-copy'>
            Search is unavailable. Clear your search to browse the docs.
          </p>
        )}
        {showResults && (
          <SearchDialogList
            className='h-full [&_#fd-search-list]:max-h-full'
            Empty={() => <output className='text-copy'>No pages found. Try a component name.</output>}
            Item={(itemProps) => (
              <SearchDialogListItem
                {...itemProps}
                className='cursor-pointer tracking-interface wrap-anywhere text-copy aria-selected:bg-surface aria-selected:text-foreground'
              />
            )}
          />
        )}
      </div>
    </DialogContent>
  )
}
