import { authClient } from '@nelsonlaidev/auth/client'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { ORPCError } from '@orpc/client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'

import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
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
  const [notice, setNotice] = useState<{ title: string; failed: boolean }>()

  const shownRef = useRef<typeof notice>(undefined)

  const refresh = useCallback(
    async (title: string) => {
      // The write has already succeeded. A failed read must never trigger a second write.
      const results = await Promise.allSettled([
        refetch(),
        client.invalidateQueries({ queryKey: orpc.comments.key() }),
        client.invalidateQueries({ queryKey: orpc.guestbook.key() }),
        client.invalidateQueries({ queryKey: orpc.admin.key() }),
        router.invalidate(),
      ])

      setNotice({ title, failed: results.some((result) => result.status === 'rejected') })
    },
    [client, refetch, router],
  )

  // Better Auth reports failed session reads through the hook even when refetch resolves.
  useEffect(() => {
    if (!notice || isRefetching || shownRef.current === notice) return
    shownRef.current = notice

    if (error || notice.failed) {
      toast.add({
        id: 'profile-refresh',
        type: 'warning',
        title: m.error_profile_refresh(),
        actionProps: {
          children: m.common_retry(),
          onClick: () => {
            void refresh(notice.title)
          },
        },
      })
      return
    }

    toast.add({ type: 'success', title: notice.title })
  }, [error, isRefetching, notice, refresh])

  return { refresh, sessionStale: Boolean(error) || isRefetching }
}

export function useAvatarMutation() {
  const { refresh } = useProfileRefresh()

  return useMutation(
    orpc.account.updateAvatar.mutationOptions({
      onSuccess: async () => refresh(m.success_avatar_updated()),
      onError: (error) => {
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_update_avatar_failed()) })
      },
    }),
  )
}
