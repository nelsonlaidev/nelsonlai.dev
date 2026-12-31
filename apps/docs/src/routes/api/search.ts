import { createFileRoute } from '@tanstack/react-router'
import { createFromSource } from 'fumadocs-core/search/server'

import { source } from '@/features/pages/source.server'

const search = createFromSource(source)

export const Route = createFileRoute('/api/search')({
  server: {
    handlers: {
      GET: async ({ request }) => search.GET(request),
    },
  },
})
