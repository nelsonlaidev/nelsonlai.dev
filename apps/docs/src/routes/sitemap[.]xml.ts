import { createSitemapResponse } from '@nelsonlaidev/seo/server'
import { createFileRoute } from '@tanstack/react-router'

import { ENV } from '@/env'
import { pages } from '@/features/pages/source.server'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => createSitemapResponse(pages.map(({ path }) => ({ url: new URL(path, ENV.SITE_URL).href }))),
    },
  },
})
