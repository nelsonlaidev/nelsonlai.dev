import { createFileRoute, notFound } from '@tanstack/react-router'

import { LegalDocument } from '@/features/pages/legal-document'
import { getPage } from '@/features/pages/pages.functions'
import { createJsonLdWebPage } from '@/lib/json-ld'
import { createSeoHead } from '@/lib/seo'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/privacy')({
  loader: async () => {
    const locale = getLocale()
    const page = await getPage({ data: { slug: 'privacy', locale } })

    if (!page) throw notFound()

    return { page, locale }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { page, locale } = loaderData
    const pathname = '/privacy'

    return createSeoHead({
      ogVersion: page.ogVersion,
      title: page.title,
      description: page.description,
      pathname,
      locale,
      jsonLd: createJsonLdWebPage({
        ogVersion: page.ogVersion,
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
  const { page } = Route.useLoaderData()

  return <LegalDocument page={page} />
}
