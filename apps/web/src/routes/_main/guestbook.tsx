import { createFileRoute, notFound } from '@tanstack/react-router'

import { getUser } from '@/features/auth/auth.functions'
import { guestbookMessagesInfiniteOptions } from '@/features/guestbook/guestbook.queries'
import { Messages } from '@/features/guestbook/messages'
import { getPage } from '@/features/pages/pages.functions'
import { createJsonLdWebPage } from '@/lib/json-ld'
import { orpc } from '@/lib/orpc-client'
import { createSeoHead } from '@/lib/seo'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/guestbook')({
  loader: async ({ context }) => {
    const locale = getLocale()
    const [page, user] = await Promise.all([getPage({ data: { slug: 'guestbook', locale } }), getUser()])

    if (!page) throw notFound()

    await Promise.all([
      context.queryClient.infiniteQuery(guestbookMessagesInfiniteOptions('newest', user?.id)),
      context.queryClient.query(orpc.guestbook.visitors.queryOptions({ input: { page: 0 } })),
    ])

    return { page, locale, userId: user?.id }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { page, locale } = loaderData
    const pathname = '/guestbook'

    return createSeoHead({
      title: page.title,
      description: page.description,
      pathname,
      locale,
      jsonLd: createJsonLdWebPage({
        title: page.title,
        description: page.description,
        pathname,
        locale,
      }),
    })
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { page, userId } = Route.useLoaderData()

  return <Messages userId={userId} title={page.title} />
}
