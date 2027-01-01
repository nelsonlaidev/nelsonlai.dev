import type { RouterClient } from '@orpc/server'

import { createORPCClient, MalformedResponseError, onError, ORPCError } from '@orpc/client'
import { RPCLink } from '@orpc/client/fetch'
import { createRouterClient } from '@orpc/server'
import { createTanstackQueryUtils } from '@orpc/tanstack-query'
import { createIsomorphicFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

import { createORPCContext } from '@/server/api/context'
import { router } from '@/server/api/routers'

import { reportUnexpectedError } from './error-monitoring'

function reportServerError(error: unknown) {
  reportUnexpectedError(error)
}

const getORPCClient = createIsomorphicFn()
  .server(() =>
    createRouterClient(router, {
      context: async () => {
        try {
          return await createORPCContext(getRequest())
        } catch (error) {
          reportUnexpectedError(error)
          throw error
        }
      },
      interceptors: [onError(reportServerError)],
    }),
  )
  .client((): RouterClient<typeof router> => {
    const link = new RPCLink({
      url: '/api/rpc',
      fetch: async (url, init, _options, path) =>
        fetch(url, path[0] === 'posts' && path[1] === 'like' ? { ...init, keepalive: true } : init),
      interceptors: [
        async (options) => {
          try {
            // The browser must receive the first HttpOnly visitor cookie before another tab posts.
            if (options.path[0] === 'guestbook' && options.path[1] === 'create' && 'locks' in navigator) {
              return await navigator.locks.request('nl.guestbook.create', async () => options.next())
            }
            return await options.next()
          } catch (error) {
            if (error instanceof MalformedResponseError) {
              // A transport can return 499 without the JSON envelope sent by our RPC route.
              if (error.response.status === 499 && !error.response.headers['content-type']) {
                throw new ORPCError('CLIENT_CLOSED_REQUEST', { cause: error })
              }

              reportUnexpectedError(error, 'browser', { path: options.path, signal: options.signal })
            }
            throw error
          }
        },
      ],
    })

    return createORPCClient(link)
  })

const client: RouterClient<typeof router> = getORPCClient()
export const orpc = createTanstackQueryUtils(client)
