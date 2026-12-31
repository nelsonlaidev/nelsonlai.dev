import { createRobotsResponse } from '@nelsonlaidev/seo/server'
import { createFileRoute } from '@tanstack/react-router'

import { ENV } from '@/env'

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () =>
        createRobotsResponse({
          siteUrl: ENV.SITE_URL,
          disallow: ['/api/'],
          cacheControl: 'public, max-age=3600',
        }),
    },
  },
})
