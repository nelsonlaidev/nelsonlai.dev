import { createFileRoute } from '@tanstack/react-router'

import { getStatus } from '@/lib/kuma.server'

export const Route = createFileRoute('/api/status')({
  server: {
    handlers: {
      GET: async () => {
        const status = await getStatus()

        return Response.json(status, {
          status: status.snapshot ? 200 : 503,
          headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
        })
      },
    },
  },
})
