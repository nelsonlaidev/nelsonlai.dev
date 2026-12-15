import type { Locale } from '@/paraglide/runtime'

import { ENV } from '@/env'
import { localizeUrl } from '@/paraglide/runtime'

// Resolve site paths to absolute, localized URLs for metadata and structured data.
export function getLocalizedUrl(pathname: `/${string}`, locale: Locale) {
  return localizeUrl(new URL(pathname, ENV.SITE_URL), { locale }).href
}

export function getOgImageUrl(pathname: `/${string}`, locale: Locale) {
  return getLocalizedUrl(`/og${pathname === '/' ? '' : pathname}/image.webp`, locale)
}
