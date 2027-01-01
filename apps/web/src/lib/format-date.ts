import { getLocale } from '@/paraglide/runtime'

const formats = {
  short: { year: 'numeric', month: 'short', day: 'numeric' },
  long: { dateStyle: 'medium', timeStyle: 'short' },
} satisfies Record<string, Intl.DateTimeFormatOptions>

const formatters = new Map<string, Intl.DateTimeFormat>()

export function formatDate(date: Date, format: keyof typeof formats, timeZone?: 'UTC' | 'Asia/Hong_Kong') {
  const locale = getLocale()
  const key = `${locale}:${format}:${timeZone ?? 'local'}`
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { ...formats[format], timeZone })
    formatters.set(key, formatter)
  }

  return formatter.format(date)
}
