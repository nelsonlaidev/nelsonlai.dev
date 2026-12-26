import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'

// Use the native frame ratio even when the thumbnail height was rounded.
export const instruments = {
  nl01: {
    code: 'NL–01',
    to: '/',
    label: m.nav_home,
    src: '/images/devices/nl01.webp',
    dark: '/images/devices/nl-night.webp',
    ratio: '1716 / 1320',
  },
  nl02: { code: 'NL–02', to: '/blog', label: m.nav_blog, src: '/images/devices/nl02.webp', ratio: '1456 / 1060' },
  nl03: {
    code: 'NL–03',
    to: '/guestbook',
    label: m.nav_guestbook,
    src: '/images/devices/nl03.webp',
    ratio: '1560 / 936',
  },
  nl04: {
    code: 'NL–04',
    to: '/dashboard',
    label: m.nav_dashboard,
    src: '/images/devices/nl04.webp',
    ratio: '2360 / 918',
  },
  nl05: { code: 'NL–05', to: '/about', label: m.nav_about, src: '/images/devices/nl05.webp', ratio: '1760 / 1530' },
  nl06: {
    code: 'NL–06',
    to: '/uses',
    label: m.nav_uses,
    src: '/images/devices/nl06-day.webp',
    dark: '/images/devices/nl06-night.webp',
    ratio: '3 / 2',
  },
} as const

export const devices = {
  ...instruments,
  nl07: { code: 'NL–07', action: 'profile', label: m.design_pass, src: '/mark.svg' },
  nl08: { code: 'NL–08', to: '/404', label: m.receiver_title, src: '/images/devices/nl08.webp' },
  nl09: {
    code: 'NL–09',
    to: '/admin',
    label: m.design_admin,
    src: '/images/devices/nl09.webp',
    compact: '/images/devices/nl09-compact.webp',
  },
  nl10: { code: 'NL–10', to: '/emails', label: m.design_printer, src: '/images/email/nl10-comment.png' },
  nl11: { code: 'NL–11', to: '/design', hash: 'components', label: m.design_panel_panel },
  nl12: {
    code: 'NL–12',
    href: SITE.status,
    label: m.design_signal_monitor,
    src: '/images/navigation/thumb-nl12-compact.webp',
  },
} as const
