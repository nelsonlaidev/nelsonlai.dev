import type { Locale } from '@/paraglide/runtime'

import { getLocale, isLocale, locales, setLocale } from '@/paraglide/runtime'

// cspell:language en-US,es,pt-br
export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  'zh-TW': '繁體中文',
  'zh-CN': '简体中文',
  ja: '日本語',
  es: 'Español',
  'pt-BR': 'Português (Brasil)',
}

export const SHORT_LOCALE_LABELS = { ...LOCALE_LABELS, 'pt-BR': 'Português' }

export const LOCALE_OPTIONS = locales.map((value) => ({ value, label: LOCALE_LABELS[value], lang: value }))

export function changeLocale(value: string) {
  if (!isLocale(value) || value === getLocale()) return

  globalThis.dispatchEvent(new CustomEvent('nl:locale-change', { detail: value }))
  void setLocale(value)
}
