import type { Locale } from '@/paraglide/runtime'

import { localizeHref } from '@/paraglide/runtime'

export const OG_IMAGE_WIDTH = 1200
export const OG_IMAGE_HEIGHT = 630

// Scripts and Playwright also import URL helpers directly, outside Vite.
declare const __OG_VERSION__: string | undefined
const OG_VERSION = typeof __OG_VERSION__ === 'string' ? __OG_VERSION__ : undefined

export function getOgVersion(revision?: string) {
  return OG_VERSION && revision ? `${OG_VERSION}.${revision}` : OG_VERSION
}

export function getOgImagePath(pathname: string, locale: Locale, format: 'webp' | 'jpg' = 'webp', revision?: string) {
  const path = localizeHref(`/og${pathname === '/' ? '' : pathname}/image.${format}`, { locale })
  const version = getOgVersion(revision)
  return version ? `${path}?v=${version}` : path
}
