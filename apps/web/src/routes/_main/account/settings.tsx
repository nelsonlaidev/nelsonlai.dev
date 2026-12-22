import { createFileRoute } from '@tanstack/react-router'

import { createPrivateSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/account/settings')({
  head: () =>
    createPrivateSeoHead({
      title: m.common_labels_settings(),
      description: m.settings_description(),
      pathname: '/account/settings',
      locale: getLocale(),
    }),
})
