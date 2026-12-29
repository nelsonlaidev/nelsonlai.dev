import type * as z from 'zod'
import type { CommentSchema } from '../schema/comments'

// A reply opens its thread and highlights itself, even when it quotes another reply.
export function getCommentLinkParams(comment: Pick<z.infer<typeof CommentSchema>, 'id' | 'parentId'>) {
  const { id, parentId } = comment

  return {
    comment: parentId ?? id,
    ...(parentId && { reply: id }),
  }
}
