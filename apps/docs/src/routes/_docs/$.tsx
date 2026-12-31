import { createFileRoute, notFound } from '@tanstack/react-router'

import { DocsPage } from '@/features/pages/docs-page'
import { documents } from '@/features/pages/documents'
import { docsLlms } from '@/features/pages/source.server'
import { createSeoHead } from '@/lib/seo'

export const Route = createFileRoute('/_docs/$')({
  server: {
    handlers: {
      GET: async ({ request, next }) => (await docsLlms.serve(new URL(request.url).pathname)) ?? next(),
    },
  },
  loader: async ({ location, parentMatchPromise }) => {
    const { loaderData } = await parentMatchPromise
    const page = loaderData?.pages.find((item) => item.path === location.pathname)

    if (!page) throw notFound()

    await documents.getPage(page.file)?.preload()

    return page
  },
  head: ({ loaderData: page }) => {
    if (!page) return {}

    return createSeoHead(page)
  },
  component: RouteComponent,
})

function RouteComponent() {
  const page = Route.useLoaderData()

  return <DocsPage page={page} />
}
