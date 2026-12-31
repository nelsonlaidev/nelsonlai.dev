import { getOgVersion } from '@nelsonlaidev/seo'
import { createFileRoute } from '@tanstack/react-router'

import { OG_VERSION } from '@/lib/og'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/og/$')({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const segments = (params._splat ?? '').split('/')
        if (segments.pop() !== 'image.webp') return new Response('Image not found', { status: 404 })

        const { getShareImage } = await import('@/features/og/render.server')
        const result = await getShareImage(segments.join('/'), getLocale())
        if (!result) return new Response('Content not found', { status: 404 })

        const query = new URL(request.url).searchParams
        const versioned = query.get('v') === getOgVersion(OG_VERSION, result.revision)
        const cacheControl = versioned
          ? 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400'
          : 'public, max-age=300, s-maxage=3600'
        return new Response(result.image, {
          headers: {
            'Content-Type': 'image/webp',
            'Cache-Control': import.meta.env.DEV ? 'no-store' : cacheControl,
          },
        })
      },
    },
  },
})
