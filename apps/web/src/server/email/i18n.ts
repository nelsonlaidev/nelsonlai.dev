import type { Locale } from '@/paraglide/runtime'

import { m } from '@/paraglide/messages'
import { isLocale } from '@/paraglide/runtime'

export type Kind = 'comment' | 'reply'
export type Language = string | null | undefined

export function notificationLocale(recipient?: Language, article?: Language): Locale {
  if (isLocale(recipient)) return recipient
  return isLocale(article) ? article : 'en'
}

const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export function excerpt(text: string, limit = 145) {
  const clean = text.replaceAll(/\s+/gu, ' ').trim()
  if (limit <= 0) return ''

  const chars = Array.from(graphemeSegmenter.segment(clean), (part) => part.segment)

  return chars.length > limit ? `${chars.slice(0, limit - 1).join('')}…` : clean
}

export function notificationSubject(kind: Kind, locale: Locale, actor: string, title: string) {
  const input = { actor: excerpt(actor, 64), title: excerpt(title, 150) }
  return kind === 'reply'
    ? m.email_notification_replied(input, { locale })
    : m.email_notification_commented(input, { locale })
}

export function notificationDate(value: Date, locale: Locale, timeZone = 'UTC') {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone }).format(value)
}
