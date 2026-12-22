import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/health')({
  server: {
    handlers: {
      GET: () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } }),
    },
  },
})
