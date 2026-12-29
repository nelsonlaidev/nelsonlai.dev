import type { RouterClient } from '@orpc/server'

import { router } from '@nelsonlaidev/api/routers'
import { createORPCClient, MalformedResponseError, onError } from '@orpc/client'
import { RPCLink } from '@orpc/client/fetch'
import { createRouterClient } from '@orpc/server'
import { createTanstackQueryUtils } from '@orpc/tanstack-query'
import { createIsomorphicFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

import { reportUnexpectedError } from './error-monitoring'
import { createORPCContext } from './orpc-context'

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
      interceptors: [
        async (options) => {
          try {
            return await options.next()
          } catch (error) {
            if (error instanceof MalformedResponseError) reportUnexpectedError(error, 'browser', options.path)
            throw error
          }
        },
      ],
    })

    return createORPCClient(link)
  })

const client: RouterClient<typeof router> = getORPCClient()
export const orpc = createTanstackQueryUtils(client)
