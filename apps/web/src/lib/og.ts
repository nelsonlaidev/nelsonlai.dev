import type { Locale } from '@/paraglide/runtime'

import { createOgImagePath, getOgVersion } from '@nelsonlaidev/seo'

import { localizeHref } from '@/paraglide/runtime'

// Scripts and Playwright also import URL helpers directly, outside Vite.
declare const __OG_VERSION__: string | undefined
export const OG_VERSION = typeof __OG_VERSION__ === 'string' ? __OG_VERSION__ : undefined

export function getOgImagePath(pathname: string, locale: Locale, revision?: string) {
  const version = getOgVersion(OG_VERSION, revision)
  return localizeHref(createOgImagePath(pathname, version), { locale })
}
