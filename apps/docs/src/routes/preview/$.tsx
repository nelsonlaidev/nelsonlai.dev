import { createRobotsMeta } from '@nelsonlaidev/seo'
import { createFileRoute, notFound } from '@tanstack/react-router'

import { examples } from '@/components/mdx/examples'

export const Route = createFileRoute('/preview/$')({
  loader: ({ params }) => {
    const name = params._splat ?? ''

    if (!examples.has(name)) throw notFound()

    return name
  },
  head: ({ params }) => ({
    meta: [{ title: `${params._splat} | Detent preview` }, createRobotsMeta({ index: false })],
  }),
  component: RouteComponent,
})

function RouteComponent() {
  const Example = examples.get(Route.useLoaderData())

  if (!Example) throw notFound()

  return (
    <main className='flex min-h-svh items-center justify-center bg-canvas bg-size-[16px_16px] bg-center p-4'>
      <Example />
    </main>
  )
}
