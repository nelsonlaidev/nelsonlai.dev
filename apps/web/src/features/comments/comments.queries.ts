import type { Outputs } from '@nelsonlaidev/api/routers'
import type { ListCommentsInputSchema } from '@nelsonlaidev/api/schema/comments'
import type { InfiniteQueryCursorSchema } from '@nelsonlaidev/api/schema/pagination'
import type { InfiniteData, QueryClient } from '@tanstack/react-query'
import type * as z from 'zod'
import type { Comment } from './types'

import { orpc } from '@/lib/orpc-client'

export function commentListInfiniteOptions(
  input: z.input<typeof ListCommentsInputSchema>,
  userId: string | null = null,
) {
  return orpc.comments.list.infiniteOptions({
    input: (cursor: z.infer<typeof InfiniteQueryCursorSchema> | undefined) => ({ ...input, cursor }),
    initialPageParam: input.cursor,
    queryKey: [...orpc.comments.list.key(), { input, userId }],
    getNextPageParam: (page) => page.nextCursor,
  })
}

function commentListKey(slug: string, userId?: string) {
  return [...orpc.comments.list.key(), { input: { slug }, ...(userId && { userId }) }]
}

export async function updateCommentVote(
  client: QueryClient,
  slug: string,
  userId: string,
  id: string,
  vote: Outputs['comments']['vote'],
) {
  // A reply can appear in a thread preview, a later page, or a pinned discussion.
  function applyVote(comment: Comment): Comment {
    if (comment.id === id) return { ...comment, ...vote }
    const { replies } = comment
    if (!replies?.comments.some((reply) => reply.id === id)) return comment

    return { ...comment, replies: { ...replies, comments: replies.comments.map((reply) => applyVote(reply)) } }
  }

  await client.cancelQueries({ queryKey: commentListKey(slug, userId) })
  client.setQueriesData<InfiniteData<Outputs['comments']['list']>>(
    { queryKey: commentListKey(slug, userId) },
    (data) => {
      if (!data) return

      const pages = data.pages.map((page) => {
        const comments = page.comments.map((comment) => applyVote(comment))
        return comments.some((comment, index) => comment !== page.comments[index]) ? { ...page, comments } : page
      })

      return pages.some((page, index) => page !== data.pages[index]) ? { ...data, pages } : undefined
    },
  )
}

export async function invalidatePostComments(client: QueryClient, slug: string) {
  await Promise.all([
    client.invalidateQueries({ queryKey: commentListKey(slug) }),
    client.invalidateQueries({ queryKey: orpc.admin.key() }),
    client.invalidateQueries({ queryKey: orpc.comments.counts.key({ input: { slug } }) }),
  ])
}
