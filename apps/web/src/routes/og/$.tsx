import { createFileRoute } from '@tanstack/react-router'

import { getOgVersion, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from '@/lib/og'
import { getLocale } from '@/paraglide/runtime'

const fallbacks = new Map<string, Promise<Buffer>>()

async function renderFallback(format: 'jpeg' | 'webp') {
  const { default: sharp } = await import('sharp')
  const { default: mark } = await import('@nelsonlaidev/brand/mark.svg?raw')
  const logo = await sharp(Buffer.from(mark)).resize(240).png().toBuffer()
  const image = await sharp({
    create: { width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, channels: 3, background: '#f7f7f4' },
  })
    .composite([{ input: logo, gravity: 'center' }])
    .toFormat(format)
    .toBuffer()

  return image
}

async function fallbackImage(format: 'jpeg' | 'webp') {
  const cached = fallbacks.get(format)
  if (cached) return cached

  const pending = renderFallback(format)
  fallbacks.set(format, pending)

  try {
    return await pending
  } catch (error) {
    fallbacks.delete(format)
    throw error
  }
}

export const Route = createFileRoute('/og/$')({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const segments = (params._splat ?? '').split('/')
        const file = segments.pop()
        if (file !== 'image.webp' && file !== 'image.jpg') return new Response('Image not found', { status: 404 })
        const path = segments.join('/')
        const query = new URL(request.url).searchParams
        const locale = getLocale()
        const format = file === 'image.jpg' ? 'jpeg' : 'webp'
        const type = `image/${format}`
        try {
          const { getShareImage } = await import('@/features/og/render.server')
          const result = await getShareImage(path, locale, format)
          if (!result) return new Response('Content not found', { status: 404 })
          const versioned = query.get('v') === getOgVersion(result.revision)
          const cacheControl = versioned
            ? 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400'
            : 'public, max-age=300, s-maxage=3600'
          return new Response(result.image, {
            headers: {
              'Content-Type': type,
              'Cache-Control': import.meta.env.DEV ? 'no-store' : cacheControl,
            },
          })
        } catch (error) {
          console.error('Failed to render sharing image', error)
          // Keep the fallback independent of the renderer and its fonts.
          const image = await fallbackImage(format)
          return new Response(new Uint8Array(image), { headers: { 'Content-Type': type, 'Cache-Control': 'no-store' } })
        }
      },
    },
  },
})
