import { createFileRoute } from '@tanstack/react-router'

import { ENV } from '@/env'
import { baseLocale, locales } from '@/paraglide/runtime'

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () => {
        const robots = [
          'User-agent: *',
          'Allow: /',
          'Allow: /api/avatar/*',
          'Disallow: /api/',
          'Disallow: /_serverFn/',
          'Disallow: /admin',
          ...locales.flatMap((locale) => {
            const prefix = locale === baseLocale ? '' : `/${locale}`
            return [`Disallow: ${prefix}/account`, `Disallow: ${prefix}/unsubscribe`]
          }),
          '',
          `Sitemap: ${new URL('/sitemap.xml', ENV.SITE_URL).href}`,
        ].join('\n')

        return new Response(robots, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600',
          },
        })
      },
    },
  },
})
