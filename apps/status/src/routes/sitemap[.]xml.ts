import { createSitemapResponse } from '@nelsonlaidev/seo/server'
import { createFileRoute } from '@tanstack/react-router'

import { ENV } from '@/env'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => createSitemapResponse([{ url: new URL('/', ENV.SITE_URL).href }], 'public, max-age=3600'),
    },
  },
})
