import { users } from '@nelsonlaidev/db/schema/auth'
import { comments, commentVotes } from '@nelsonlaidev/db/schema/comments'
import { ORPCError } from '@orpc/server'
import { and, eq, inArray, isNull, ne, or, sql } from 'drizzle-orm'
import * as z from 'zod'

import { notifyComment } from '../lib/comment-notifications'
import { ensurePostRow } from '../lib/ensure-post-row'
import { createTimestampPagination } from '../pagination'
import { protectedProcedure, publicQuery } from '../procedures'
import {
  CommentCountsSchema,
  CreateCommentInputSchema,
  DeleteCommentInputSchema,
  ListCommentsInputSchema,
  ListCommentsOutputSchema,
  VoteCommentInputSchema,
} from '../schema/comments'
import { PostSlugInputSchema } from '../schema/posts'

const list = publicQuery
  .input(ListCommentsInputSchema)
  .output(ListCommentsOutputSchema)
  .handler(async ({ input, context }) => {
    // When the highlight fills a one-item page, start ordinary pagination at the first row.
    const afterHighlight = input.cursor && input.cursor.id === input.highlightedCommentId
    const pagination = createTimestampPagination(comments, afterHighlight ? { ...input, cursor: undefined } : input)

    const scope = and(
      eq(comments.postSlug, input.slug),
      input.parentId ? eq(comments.parentId, input.parentId) : isNull(comments.parentId),
    )
    const selection = {
      id: comments.id,
      body: comments.body,
      postSlug: comments.postSlug,
      parentId: comments.parentId,
      replyToId: comments.replyToId,
      userId: comments.userId,
      isDeleted: comments.isDeleted,
      createdAt: comments.createdAt,
      replyCount:
        sql<number>`(select count(*) from ${comments} as replies where replies.parent_id = ${comments.id})`.mapWith(
          Number,
        ),
      likeCount:
        sql<number>`(select count(*) from ${commentVotes} where ${commentVotes.commentId} = ${comments.id} and ${commentVotes.isLike} = true)`.mapWith(
          Number,
        ),
      liked: context.session
        ? sql<boolean>`exists (
        select 1 from ${commentVotes}
        where ${commentVotes.commentId} = ${comments.id}
          and ${commentVotes.userId} = ${context.session.user.id}
          and ${commentVotes.isLike} = true
      )`
        : sql<boolean>`false`,
      user: {
        id: users.id,
        name: users.name,
        avatarSeed: users.avatarSeed,
        role: users.role,
      },
    }

    const rows = await context.db
      .select(selection)
      .from(comments)
      .leftJoin(users, eq(users.id, comments.userId))
      .where(
        and(
          scope,
          pagination.where,
          input.highlightedCommentId ? ne(comments.id, input.highlightedCommentId) : undefined,
        ),
      )
      .orderBy(...pagination.orderBy)
      .limit(pagination.limit)

    if (input.highlightedCommentId && !input.cursor) {
      const [highlighted] = await context.db
        .select(selection)
        .from(comments)
        .leftJoin(users, eq(users.id, comments.userId))
        .where(and(scope, eq(comments.id, input.highlightedCommentId)))
      if (highlighted) rows.unshift(highlighted)
    }

    const page = pagination.getPage(rows)
    const ids = page.items.flatMap(({ replyToId }) => (replyToId && replyToId !== input.parentId ? [replyToId] : []))
    const targets =
      input.parentId && ids.length > 0
        ? await context.db
            .select({ id: comments.id, name: users.name, body: sql<string>`left(${comments.body}, 160)` })
            .from(comments)
            .leftJoin(users, eq(users.id, comments.userId))
            .where(
              and(
                inArray(comments.id, ids),
                eq(comments.postSlug, input.slug),
                eq(comments.parentId, input.parentId),
                eq(comments.isDeleted, false),
              ),
            )
        : []
    const quotes = new Map(targets.map((target) => [target.id, target]))

    return {
      comments: page.items.map((comment) => ({
        ...comment,
        quote: comment.replyToId && !comment.isDeleted ? (quotes.get(comment.replyToId) ?? null) : null,
        body: comment.isDeleted ? '' : comment.body,
      })),
      nextCursor: page.nextCursor,
    }
  })

const counts = publicQuery
  .input(PostSlugInputSchema)
  .output(CommentCountsSchema)
  .handler(async ({ input, context }) => {
    const [result] = await context.db
      .select({
        comments: sql<number>`count(*) filter (where ${comments.parentId} is null)`.mapWith(Number),
        replies: sql<number>`count(*) filter (where ${comments.parentId} is not null)`.mapWith(Number),
      })
      .from(comments)
      .where(and(eq(comments.postSlug, input.slug), eq(comments.isDeleted, false)))

    return result ?? { comments: 0, replies: 0 }
  })

const create = protectedProcedure
  .input(CreateCommentInputSchema)
  .output(z.object({ id: z.string() }))
  .handler(async ({ input, context }) => {
    const post = context.getPosts().find((post) => post.slug === input.slug && post.locale === input.locale)
    if (!post) throw new ORPCError('NOT_FOUND')

    const comment = await context.db.transaction(async (tx) => {
      await ensurePostRow(tx, input.slug)

      if (input.replyToId && !input.parentId) throw new ORPCError('BAD_REQUEST')

      if (input.parentId) {
        const [parent] = await tx.select().from(comments).where(eq(comments.id, input.parentId)).for('update')
        if (!parent || parent.postSlug !== input.slug || parent.parentId || parent.isDeleted)
          throw new ORPCError('BAD_REQUEST', { message: 'Invalid parent comment' })

        if (input.replyToId && input.replyToId !== input.parentId) {
          const [target] = await tx
            .select({ id: comments.id })
            .from(comments)
            .where(
              and(
                eq(comments.id, input.replyToId),
                eq(comments.parentId, parent.id),
                eq(comments.postSlug, input.slug),
                eq(comments.isDeleted, false),
              ),
            )
            .for('update')

          if (!target) throw new ORPCError('BAD_REQUEST', { message: 'Invalid reply target' })
        }
      }

      const [created] = await tx
        .insert(comments)
        .values({
          body: input.body,
          postSlug: input.slug,
          userId: context.session.user.id,
          parentId: input.parentId,
          replyToId: input.replyToId ?? input.parentId,
        })
        .returning()
      if (!created) throw new ORPCError('INTERNAL_SERVER_ERROR')
      return created
    })

    void notifyComment(comment, context.session.user, post, context.db)

    return { id: comment.id }
  })

const remove = protectedProcedure
  .input(DeleteCommentInputSchema)
  .output(z.void())
  .handler(async ({ input, context }) => {
    await context.db.transaction(async (tx) => {
      // Lock the root before a reply so creation, deletion, and cleanup use the same order.
      const [target] = await tx.select({ parentId: comments.parentId }).from(comments).where(eq(comments.id, input.id))
      if (!target) throw new ORPCError('NOT_FOUND')
      const rootId = target.parentId ?? input.id
      const [root] = await tx.select().from(comments).where(eq(comments.id, rootId)).for('update')
      if (!root) throw new ORPCError('NOT_FOUND')
      const [comment] =
        rootId === input.id ? [root] : await tx.select().from(comments).where(eq(comments.id, input.id)).for('update')
      if (!comment) throw new ORPCError('NOT_FOUND')
      if (comment.userId !== context.session.user.id) throw new ORPCError('FORBIDDEN')
      if (comment.isDeleted) throw new ORPCError('NOT_FOUND')

      const [reply] = await tx
        .select({ id: comments.id })
        .from(comments)
        .where(or(eq(comments.parentId, comment.id), eq(comments.replyToId, comment.id)))
        .limit(1)
      if (reply) {
        await tx.update(comments).set({ body: '', isDeleted: true }).where(eq(comments.id, comment.id))
      } else {
        await tx.delete(comments).where(eq(comments.id, comment.id))
        // Retain deleted targets only while the thread still references them.
        let referencedId = comment.replyToId

        // Each deleted target determines the next link in this chain.
        // oxlint-disable no-await-in-loop
        while (referencedId && referencedId !== root.id) {
          const [dependent] = await tx
            .select({ id: comments.id })
            .from(comments)
            .where(eq(comments.replyToId, referencedId))
            .limit(1)
          if (dependent) break

          const [removed] = await tx
            .delete(comments)
            .where(
              and(
                eq(comments.id, referencedId),
                eq(comments.parentId, root.id),
                eq(comments.isDeleted, true),
                eq(comments.body, ''),
              ),
            )
            .returning({ replyToId: comments.replyToId })

          referencedId = removed?.replyToId ?? null
        }

        // oxlint-enable no-await-in-loop

        if (comment.parentId && root.isDeleted && !root.body) {
          const [remaining] = await tx
            .select({ id: comments.id })
            .from(comments)
            .where(eq(comments.parentId, root.id))
            .limit(1)
          if (!remaining) await tx.delete(comments).where(eq(comments.id, root.id))
        }
      }
    })
  })

const vote = protectedProcedure
  .input(VoteCommentInputSchema)
  .output(z.void())
  .handler(async ({ input, context }) => {
    await context.db.transaction(async (tx) => {
      const [comment] = await tx.select().from(comments).where(eq(comments.id, input.id)).for('update')
      if (!comment || comment.isDeleted) throw new ORPCError('NOT_FOUND')
      const userId = context.session.user.id
      if (input.isLike === null) {
        await tx.delete(commentVotes).where(and(eq(commentVotes.userId, userId), eq(commentVotes.commentId, input.id)))
        return
      }
      await tx
        .insert(commentVotes)
        .values({ userId, commentId: input.id, isLike: input.isLike })
        .onConflictDoUpdate({ target: [commentVotes.userId, commentVotes.commentId], set: { isLike: input.isLike } })
    })
  })

export const commentsRouter = {
  list,
  counts,
  create,
  delete: remove,
  vote,
}
