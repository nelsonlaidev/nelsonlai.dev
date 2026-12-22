import { createFileRoute } from '@tanstack/react-router'

import { createPrivateSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/account/sessions')({
  head: () =>
    createPrivateSeoHead({
      title: m.account_active_sessions(),
      description: m.account_description(),
      pathname: '/account/sessions',
      locale: getLocale(),
    }),
})
