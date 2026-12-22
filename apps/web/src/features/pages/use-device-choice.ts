import { useHydrated } from '@tanstack/react-router'
import { useState } from 'react'
import * as z from 'zod'

import { useLocaleHandoff } from '@/features/posts/use-locale-handoff'

// A language change performs a document navigation. Hand off the selection
// once to the target locale without making it a persistent device preference.
export function useDeviceChoice<T extends number | boolean | undefined>(
  device: 'album' | 'desk',
  initial: T,
  choices: readonly T[],
) {
  const hydrated = useHydrated()
  const schema = z.custom<T>((value) => choices.some((choice) => choice === value))
  const saved: T | null = useLocaleHandoff<T>(`nl.${device}.locale`, schema, capture)
  const [value, setValue] = useState<T>(saved ?? initial)

  function capture(): T {
    return value
  }

  return [hydrated ? value : initial, setValue] as const
}
