import { router } from '@nelsonlaidev/api/routers'
import { onError, ORPCError } from '@orpc/client'
import { os } from '@orpc/server'
import { BodyLimitPlugin, RPCHandler } from '@orpc/server/fetch'
import { createFileRoute } from '@tanstack/react-router'

import { ENV } from '@/env'
import { errorStatuses, isUnexpectedError, reportUnexpectedError } from '@/lib/error-monitoring'
import { createORPCContext } from '@/lib/orpc-context'

// Resolve the session after oRPC has matched a procedure and decoded the request.
const httpRouter = os
  .$context<{ request: Request }>()
  .use(async ({ context, next, path }) => next({ context: await createORPCContext(context.request, path[0]) }))
  .router(router)

const handler = new RPCHandler(httpRouter, {
  errorStatuses,
  plugins: [new BodyLimitPlugin({ maxBodySize: 2 * 1024 * 1024 })],
  interceptors: [onError(logUnexpectedError)],
})

function logUnexpectedError(error: unknown) {
  if (!isUnexpectedError(error)) return

  console.error(error)
  reportUnexpectedError(error)
}

function isAllowedRequest(headers: Headers) {
  const origin = headers.get('origin')
  const site = headers.get('sec-fetch-site')

  if (site !== null && site !== 'same-origin') return false
  if (origin !== null) return origin === new URL(ENV.SITE_URL).origin
  if (site === 'same-origin') return true

  // Non-browser clients may omit both headers. Only accept JSON in that case.
  return headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() === 'application/json'
}

export const Route = createFileRoute('/api/rpc/$')({
  server: {
    handlers: {
      // Unhandled methods otherwise fall through to the HTML renderer.
      ANY: () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } }),

      POST: async ({ request }) => {
        if (request.signal.aborted) {
          return Response.json({ json: new ORPCError('CLIENT_CLOSED_REQUEST').toJSON() }, { status: 499 })
        }

        if (!isAllowedRequest(request.headers)) {
          return Response.json({ json: new ORPCError('FORBIDDEN').toJSON() }, { status: 403 })
        }

        const { response } = await handler.handle(request, {
          prefix: '/api/rpc',
          context: { request },
        })

        return response ?? Response.json({ json: new ORPCError('NOT_FOUND').toJSON() }, { status: 404 })
      },
    },
  },
})
