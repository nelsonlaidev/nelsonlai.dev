import { ORPCError } from '@orpc/client'

import { orpc } from '@/lib/orpc-client'

export function requiresSessionSignIn(error: unknown) {
  return error instanceof ORPCError && (error.code === 'SESSION_NOT_FRESH' || error.code === 'UNAUTHORIZED')
}

export function accountSessionsQueryOptions(userId: string) {
  return orpc.account.listSessions.queryOptions({
    queryKey: [...orpc.account.listSessions.key(), { userId }],
    meta: { errorHandledLocally: true },
    retry: (failureCount, error) => !requiresSessionSignIn(error) && failureCount < 3,
  })
}
