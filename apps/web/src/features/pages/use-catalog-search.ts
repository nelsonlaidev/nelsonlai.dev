import type { ZodType } from 'zod'

import { useHydrated, useRouter } from '@tanstack/react-router'
import { useLayoutEffect, useRef, useState } from 'react'

import { useLocaleHandoff } from '@/hooks/use-locale-handoff'
import { normalizeSearch } from '@/lib/search'

// Match the router's scroll snapshot to the filters that produced that layout.
// Keep the original list key while a masked project dialog changes the URL.
const historyEntries = new Map<string, { query: string }>()

export function useCatalogSearch<T extends { query: string }>(
  key: string,
  schema: ZodType<T>,
  capture: (query: string) => T,
) {
  const router = useRouter()
  const [entry] = useState(() => router.state.location.state.__TSR_key)
  const handoff: T | null = useLocaleHandoff<T>(key, schema, (): T => capture(value))
  const [initial] = useState<T | undefined>(
    () => handoff ?? (entry ? schema.safeParse(historyEntries.get(entry)).data : undefined),
  )
  const hydrated = useHydrated()
  const [value, setValue] = useState<string>(initial?.query ?? '')

  useLayoutEffect(() => {
    if (!entry || !hydrated) return
    historyEntries.set(entry, capture(value))
    if (historyEntries.size > 32) {
      const oldest = historyEntries.keys().next().value
      if (oldest) historyEntries.delete(oldest)
    }
  }, [entry, hydrated, capture, value])

  const inputRef = useRef<HTMLInputElement>(null)
  const query = hydrated ? value : ''
  const term = normalizeSearch(query)
  const searching = Boolean(term)

  // Keep the focused field on screen when the feature above it collapses or returns.
  useLayoutEffect(() => {
    const input = inputRef.current
    if (!input || document.activeElement !== input) return

    const top = input.getBoundingClientRect().top
    if (top < 84 || top > globalThis.innerHeight * 0.55) {
      globalThis.scrollBy({ top: top - Math.max(92, globalThis.innerHeight * 0.36), behavior: 'instant' })
    }
  }, [searching])

  return { initial, inputRef, query, term, searching, setQuery: setValue }
}
