import type { Context } from './context'

import { checkRateLimit, ratelimit } from '@nelsonlaidev/kv'
import { defineMeta, ORPCError, os } from '@orpc/server'

import { getAnonymousKey } from './lib/anonymous-key'

const o = os.$context<Context>()
const [setReadOnly, isReadOnly] = defineMeta('readOnly', (enabled: boolean) => enabled)

const rateLimitMiddleware = o.middleware(async ({ path, context, procedure, next }) => {
  const key = getAnonymousKey(context.headers, context.localClient)
  const result = await checkRateLimit(ratelimit, `${path.join(':')}:${key}`)

  if (result === 'limited') throw new ORPCError('TOO_MANY_REQUESTS')

  // Only explicitly read-only procedures can continue without a shared limit.
  if (result === 'unavailable' && !isReadOnly(procedure)) {
    throw new ORPCError('SERVICE_UNAVAILABLE')
  }

  return next()
})

const authMiddleware = o.middleware(async ({ context, next }) => {
  if (!context.session?.user) {
    throw new ORPCError('UNAUTHORIZED')
  }

  return next({ context: { session: context.session } })
})

export const publicProcedure = o.use(rateLimitMiddleware)
export const protectedProcedure = publicProcedure.use(authMiddleware)

export const adminProcedure = protectedProcedure.use(async ({ context, next }) => {
  if (context.session.user.role !== 'admin') throw new ORPCError('FORBIDDEN')

  return next()
})

export const readOnly = setReadOnly(true)
export const publicQuery = publicProcedure.meta(readOnly)
export const protectedQuery = protectedProcedure.meta(readOnly)
export const adminQuery = adminProcedure.meta(readOnly)
