import type { DeviceId } from '@nelsonlaidev/brand/devices'
import type { SitePanel } from '@/features/account/use-site-panels'

import { devices as artwork } from '@nelsonlaidev/brand/devices'

import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'

type DeviceDestination = { to: string; hash?: string } | { href: string } | { action: NonNullable<SitePanel> }

export const devices = {
  nl01: { ...artwork.nl01, to: '/', label: m.nav_home },
  nl02: { ...artwork.nl02, to: '/blog', label: m.nav_blog },
  nl03: { ...artwork.nl03, to: '/guestbook', label: m.nav_guestbook },
  nl04: { ...artwork.nl04, to: '/dashboard', label: m.nav_dashboard },
  nl05: { ...artwork.nl05, to: '/about', label: m.nav_about },
  nl06: { ...artwork.nl06, to: '/uses', label: m.nav_uses },
  nl07: { ...artwork.nl07, action: 'profile', label: m.design_pass },
  nl08: { ...artwork.nl08, to: '/404', label: m.receiver_title },
  nl09: { ...artwork.nl09, to: '/admin', label: m.design_admin },
  nl10: { ...artwork.nl10, to: '/emails', label: m.design_printer },
  nl11: { ...artwork.nl11, to: '/design', hash: 'components', label: m.design_panel_panel },
  nl12: { ...artwork.nl12, href: SITE.status, label: m.design_signal_monitor },
} as const satisfies {
  [Id in DeviceId]: (typeof artwork)[Id] & { label: () => string } & DeviceDestination
}

export function slideCounter(index: number) {
  return `${String(index + 1).padStart(2, '0')} / ${String(artwork.nl05.slides.length).padStart(2, '0')}`
}
