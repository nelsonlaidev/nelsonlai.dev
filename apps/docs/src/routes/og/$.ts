import { createOgImagePath } from '@nelsonlaidev/seo'
import { createFileRoute } from '@tanstack/react-router'

import { pages } from '@/features/pages/source.server'

export const Route = createFileRoute('/og/$')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const imagePath = `/og/${params._splat}`
        const page = pages.find((item) => createOgImagePath(item.path) === imagePath)

        if (!page) return new Response('Not found', { status: 404 })

        const { renderShareImage } = await import('@/features/og/render.server')
        const image = await renderShareImage(page)

        return new Response(new Uint8Array(image), {
          headers: {
            'Content-Type': 'image/webp',
            'Cache-Control': import.meta.env.DEV ? 'no-store' : 'public, max-age=300, s-maxage=3600',
          },
        })
      },
    },
  },
})
