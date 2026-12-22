import type { DateTimeFormatOptions } from 'use-intl'

import { useHydrated } from '@tanstack/react-router'
import { useFormatter, useNow } from 'use-intl'

type FormattedDateOptions = {
  relative?: boolean
  threshold?: number
  formatName?: string
  formatOptions?: DateTimeFormatOptions
}

type DateInput = Date | string | number

export function useFormattedDate(date: DateInput, options: FormattedDateOptions = {}): string | null {
  const { relative = false, threshold = 7, formatName = 'short', formatOptions } = options
  const format = useFormatter()
  const now = useNow(relative ? { updateInterval: 60_000 } : undefined)
  const hydrated = useHydrated()
  const dateTime = new Date(date)
  if (!hydrated || Number.isNaN(dateTime.getTime())) return null

  const useRelative = relative && Math.abs(now.getTime() - dateTime.getTime()) <= threshold * 86_400_000

  return useRelative
    ? format.relativeTime(dateTime, now)
    : format.dateTime(dateTime, formatName, {
        ...formatOptions,
        timeZone: formatOptions?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      })
}
