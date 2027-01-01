import { useHydrated } from '@tanstack/react-router'

import { formatDate } from '@/lib/format-date'

export function useFormattedDate(date: Date | string | number, format: 'short' | 'long' = 'short') {
  const hydrated = useHydrated()
  const dateTime = new Date(date)
  if (!hydrated || Number.isNaN(dateTime.getTime())) return null

  return formatDate(dateTime, format)
}
