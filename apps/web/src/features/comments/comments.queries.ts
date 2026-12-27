import type { ListCommentsInputSchema } from '@nelsonlaidev/api/schema/comments'
import type { InfiniteQueryCursorSchema } from '@nelsonlaidev/api/schema/pagination'
import type { QueryClient } from '@tanstack/react-query'
import type * as z from 'zod'

import { orpc } from '@/lib/orpc-client'

export function commentListInfiniteOptions(
  input: Omit<z.input<typeof ListCommentsInputSchema>, 'cursor'>,
  userId: string | null = null,
) {
  return orpc.comments.list.infiniteOptions({
    input: (cursor: z.infer<typeof InfiniteQueryCursorSchema> | undefined) => ({ ...input, cursor }),
    initialPageParam: undefined,
    queryKey: [...orpc.comments.list.key(), { input, userId }],
    getNextPageParam: (page) => page.nextCursor,
  })
}

export function commentListKey(slug: string) {
  return [...orpc.comments.list.key(), { input: { slug } }]
}

export async function invalidatePostComments(client: QueryClient, slug: string) {
  await Promise.all([
    client.invalidateQueries({ queryKey: commentListKey(slug) }),
    client.invalidateQueries({ queryKey: orpc.comments.counts.key({ input: { slug } }) }),
  ])
}
