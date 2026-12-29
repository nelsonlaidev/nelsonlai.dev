import { authClient } from '@nelsonlaidev/auth/client'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { ORPCError } from '@orpc/client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'

import { getRequestErrorMessage } from '@/lib/get-request-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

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

export function useProfileRefresh() {
  const client = useQueryClient()
  const router = useRouter()
  const { refetch, error, isRefetching } = authClient.useSession()

  async function refresh(title: string) {
    // Finish the notification even if the user switches panels during a save.
    const [session, route, ...lists] = await Promise.allSettled([
      refetch(),
      router.invalidate(),
      client.invalidateQueries({ queryKey: orpc.comments.key() }, { throwOnError: true }),
      client.invalidateQueries({ queryKey: orpc.guestbook.key() }, { throwOnError: true }),
      client.invalidateQueries({ queryKey: orpc.admin.key() }, { throwOnError: true }),
    ])

    // Better Auth stores read errors even when refetch resolves.
    const current: unknown = authClient.$store.atoms.session?.get()
    const readFailed = current && typeof current === 'object' && 'error' in current && current.error
    if (readFailed || session.status === 'rejected' || route.status === 'rejected') {
      toast.add({
        id: 'profile-refresh',
        type: 'warning',
        title: m.error_profile_refresh(),
        actionProps: {
          children: m.common_retry(),
          onClick: () => {
            void refresh(title)
          },
        },
      })
      return
    }

    // The query cache already supplies a retry action for failed list reads.
    if (lists.every((result) => result.status === 'fulfilled')) toast.add({ type: 'success', title })
  }

  return { refresh, sessionStale: Boolean(error) || isRefetching }
}

export function useAvatarMutation() {
  const { refresh } = useProfileRefresh()

  return useMutation(
    orpc.account.updateAvatar.mutationOptions({
      onSuccess: async () => refresh(m.success_avatar_updated()),
      onError: (error) => {
        toast.add({ type: 'error', title: getRequestErrorMessage(error, m.error_update_avatar_failed()) })
      },
    }),
  )
}
