import { toast } from '@nelsonlaidev/ui/components/toast'
import { QueryCache, QueryClient } from '@tanstack/react-query'

import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { m } from '@/paraglide/messages'

export function createQueryClient() {
  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (import.meta.env.SSR) return
        if (query.meta?.errorHandledLocally) return
        if (query.state.data === undefined || query.state.fetchMeta?.fetchMore?.direction === 'forward') return

        toast.add({
          id: `query:${query.queryHash}`,
          type: 'error',
          title: getMutationErrorMessage(error, m.common_error()),
          actionProps: {
            children: m.common_retry(),
            onClick: () => {
              void queryClient.refetchQueries({
                queryKey: query.queryKey,
                exact: true,
                type: 'active',
              })
            },
          },
        })
      },
    }),
    defaultOptions: { queries: { staleTime: 60 * 1000 } },
  })

  return queryClient
}
