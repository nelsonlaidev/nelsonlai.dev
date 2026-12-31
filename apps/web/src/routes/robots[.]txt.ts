import { createRobotsResponse } from '@nelsonlaidev/seo/server'
import { createFileRoute } from '@tanstack/react-router'

import { ENV } from '@/env'
import { baseLocale, locales } from '@/paraglide/runtime'

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () =>
        createRobotsResponse({
          siteUrl: ENV.SITE_URL,
          allow: ['/', '/api/avatar/*'],
          disallow: [
            '/api/',
            '/admin',
            ...locales.flatMap((locale) => {
              const prefix = locale === baseLocale ? '' : `/${locale}`
              return [`${prefix}/account`, `${prefix}/unsubscribe`]
            }),
          ],
          cacheControl: 'public, max-age=3600',
        }),
    },
  },
})
