import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import * as z from 'zod'

import { UnsubscribeForm } from '@/features/notifications/unsubscribe-form'
import { createPrivateSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/unsubscribe')({
  validateSearch: (search) => {
    const parsed = z.object({ token: z.string().max(4096).optional() }).safeParse(search)
    return parsed.success ? parsed.data : { token: undefined }
  },
  head: () => {
    const head = createPrivateSeoHead({
      title: m.common_labels_unsubscribe(),
      description: m.unsubscribe_stop_receiving_email_notifications(),
      pathname: '/unsubscribe',
      locale: getLocale(),
    })

    return { ...head, meta: [...head.meta, { name: 'referrer', content: 'no-referrer' }] }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { token } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [captured, setCaptured] = useState(token)

  useEffect(() => {
    if (token === undefined) return

    void navigate({ search: {}, replace: true, resetScroll: false })
  }, [navigate, token])

  if (token !== undefined && token !== captured) setCaptured(token)

  return <UnsubscribeForm key={captured} token={captured} />
}
