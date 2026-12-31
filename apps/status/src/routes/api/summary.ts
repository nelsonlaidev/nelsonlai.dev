import { createFileRoute } from '@tanstack/react-router'

import { getStatus } from '@/lib/kuma.server'
import { overallStatus } from '@/lib/status'

export const Route = createFileRoute('/api/summary')({
  server: {
    handlers: {
      GET: async () => {
        const { snapshot, now, failed } = await getStatus()
        const { code } = overallStatus(snapshot, now, failed)

        return Response.json(
          { status: code },
          {
            status: snapshot ? 200 : 503,
            headers: {
              'Access-Control-Allow-Origin': '*',
              'Cache-Control': 'no-store',
              'X-Robots-Tag': 'noindex',
            },
          },
        )
      },
    },
  },
})
