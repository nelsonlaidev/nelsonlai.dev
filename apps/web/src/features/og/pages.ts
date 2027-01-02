import type { Locale } from '@/paraglide/runtime'

import { HEADER_LINKS } from '@/lib/navigation'
import { m } from '@/paraglide/messages'

export function sharePages(locale: Locale) {
  return [
    ...HEADER_LINKS.map(({ to, label, description }) => ({
      id: to.slice(1) || 'home',
      path: to,
      title: label({}, { locale }),
      description: (to === '/about' ? m.about_album_intro : description)({}, { locale }),
    })),
    {
      id: 'brand',
      path: '/brand',
      title: m.nav_brand({}, { locale }),
      description: m.brand_description({}, { locale }),
    },
    {
      id: 'devices',
      path: '/devices',
      title: m.design_devices({}, { locale }),
      description: m.design_intro({}, { locale }),
    },
    {
      id: 'emails',
      path: '/emails',
      title: m.email_title({}, { locale }),
      description: m.email_description({}, { locale }),
    },
    { id: 'privacy', path: '/privacy', title: m.common_labels_privacy({}, { locale }) },
    { id: 'terms', path: '/terms', title: m.common_labels_terms({}, { locale }) },
    {
      id: '404',
      path: '/404',
      title: m.receiver_title({}, { locale }),
      description: m.receiver_description({}, { locale }),
    },
    {
      id: '500',
      path: '/500',
      title: m.fault_title({}, { locale }),
      description: m.fault_description({}, { locale }),
    },
  ]
}
