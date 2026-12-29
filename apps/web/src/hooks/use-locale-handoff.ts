import { useEffect, useEffectEvent, useState } from 'react'
import * as z from 'zod'

import { getLocale } from '@/paraglide/runtime'

// Paraglide loads a fresh document. Transfer state once on an explicit locale
// change and discard it on regular reloads, history navigation or mismatches.
export function useLocaleHandoff<T>(key: string | undefined, schema: z.ZodType<T>, capture: () => T | undefined) {
  const [initial] = useState(() => {
    if (import.meta.env.SSR || !key) return null

    try {
      const saved = sessionStorage.getItem(key)
      if (!saved) return null

      const navigation = performance.getEntriesByType('navigation')[0]
      if (navigation instanceof PerformanceNavigationTiming && navigation.type !== 'navigate') return null

      const data = z.object({ locale: z.literal(getLocale()), value: schema }).parse(JSON.parse(saved))

      return data.value
    } catch {
      return null
    }
  })

  const captureLatest = useEffectEvent(capture)

  useEffect(() => {
    if (!key) return

    const storageKey = key
    function transfer(event: Event) {
      if (!(event instanceof CustomEvent) || typeof event.detail !== 'string') return

      const value = captureLatest()
      if (value === undefined) return

      try {
        sessionStorage.setItem(storageKey, JSON.stringify({ locale: event.detail, value }))
      } catch {
        // Keep editing available even when storage is blocked.
      }
    }

    try {
      sessionStorage.removeItem(key)
    } catch {
      return
    }

    globalThis.addEventListener('nl:locale-change', transfer)
    return () => {
      globalThis.removeEventListener('nl:locale-change', transfer)
    }
  }, [key])

  return initial
}
