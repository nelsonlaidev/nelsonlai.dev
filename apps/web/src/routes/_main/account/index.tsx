import { createFileRoute } from '@tanstack/react-router'

import { createPrivateSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/account/')({
  head: () =>
    createPrivateSeoHead({
      title: m.common_labels_account(),
      description: m.account_description(),
      pathname: '/account',
      locale: getLocale(),
    }),
})
