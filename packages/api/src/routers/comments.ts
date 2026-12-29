import type { Database } from '@nelsonlaidev/db'

import { users } from '@nelsonlaidev/db/schema/auth'
import { comments, commentVotes } from '@nelsonlaidev/db/schema/comments'
import { ORPCError } from '@orpc/server'
import { and, asc, count, eq, inArray, isNull, ne, or, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import * as z from 'zod'

import { notifyComment } from '../lib/comment-notifications'
import { ensurePostRow, requirePublishedPost } from '../lib/posts'
import { createTimestampPagination } from '../pagination'
import { protectedProcedure, publicQuery } from '../procedures'
import {
  CommentCountsSchema,
  CommentIdInputSchema,
  CreateCommentInputSchema,
  ListCommentsInputSchema,
  ListCommentsOutputSchema,
  VoteCommentInputSchema,
} from '../schema/comments'
import { DEFAULT_PAGE_SIZE } from '../schema/pagination'
import { PostSlugInputSchema } from '../schema/posts'

function commentSelection(viewerId?: string) {
  return {
    id: comments.id,
    body: comments.body,
    postSlug: comments.postSlug,
    parentId: comments.parentId,
    replyToId: comments.replyToId,
    userId: comments.userId,
    isDeleted: comments.isDeleted,
    createdAt: comments.createdAt,
    replyCount: sql<number>`(
      select count(*) from ${comments} as replies
      where replies.parent_id = ${comments.id}
    )`.mapWith(Number),
    likeCount: sql<number>`(
      select count(*) from ${commentVotes}
      where ${commentVotes.commentId} = ${comments.id}
        and ${commentVotes.isLike} = true
    )`.mapWith(Number),
    liked:
      viewerId === undefined
        ? sql<boolean>`false`
        : sql<boolean>`exists (
          select 1 from ${commentVotes}
          where ${commentVotes.commentId} = ${comments.id}
            and ${commentVotes.userId} = ${viewerId}
            and ${commentVotes.isLike} = true
        )`,
    user: {
      id: users.id,
      name: users.name,
      avatarSeed: users.avatarSeed,
      role: users.role,
    },
  }
}

async function loadQuotedReplies(db: Database, slug: string, ids: string[]) {
  if (ids.length === 0) return []

  return db
    .select({
      id: comments.id,
      parentId: comments.parentId,
      name: users.name,
      body: sql<string>`left(${comments.body}, 160)`,
    })
    .from(comments)
    .leftJoin(users, eq(users.id, comments.userId))
    .where(and(inArray(comments.id, ids), eq(comments.postSlug, slug), eq(comments.isDeleted, false)))
}

const list = publicQuery
  .input(ListCommentsInputSchema)
  .output(ListCommentsOutputSchema)
  .handler(async ({ input, context }) => {
    requirePublishedPost(context, input.slug)
    // When the highlight fills a one-item page, start ordinary pagination at the first row.
    const afterHighlight = input.cursor && input.cursor.id === input.highlightedCommentId
    const pagination = createTimestampPagination(comments, afterHighlight ? { ...input, cursor: undefined } : input)

    const scope = and(
      eq(comments.postSlug, input.slug),
      input.parentId ? eq(comments.parentId, input.parentId) : isNull(comments.parentId),
    )
    const selection = commentSelection(context.session?.user.id)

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

    // A highlighted thread fetches its own page so it can pin a specific reply.
    const threadIds =
      input.includeReplies && !input.parentId
        ? page.items
            .filter((item) => item.replyCount > 0 && item.id !== input.highlightedCommentId)
            .map((item) => item.id)
        : []
    const reply = alias(comments, 'reply')
    const replyPagination = createTimestampPagination(reply, { sort: 'oldest', limit: DEFAULT_PAGE_SIZE })
    let replies: typeof rows = []

    if (threadIds.length > 0) {
      // The lateral join reads one bounded page per thread using the parent/timestamp index.
      const root = alias(comments, 'root')
      const firstReplies = context.db
        .select({ id: reply.id })
        .from(reply)
        .where(and(eq(reply.parentId, root.id), eq(reply.postSlug, input.slug)))
        .orderBy(...replyPagination.orderBy)
        .limit(replyPagination.limit)
        .as('first_replies')

      replies = await context.db
        .select(selection)
        .from(root)
        .innerJoinLateral(firstReplies, sql`true`)
        .innerJoin(comments, eq(comments.id, firstReplies.id))
        .leftJoin(users, eq(users.id, comments.userId))
        .where(inArray(root.id, threadIds))
        .orderBy(asc(comments.createdAt), asc(comments.id))
    }

    const repliesByParent = Map.groupBy(replies, (item) => item.parentId)
    const quotedReplyIds = [...page.items, ...replies].flatMap(({ replyToId, parentId }) =>
      replyToId && replyToId !== parentId ? [replyToId] : [],
    )
    const quotedReplies = await loadQuotedReplies(context.db, input.slug, quotedReplyIds)
    const quotes = new Map(quotedReplies.map((reply) => [reply.id, reply]))

    function presentComment(comment: (typeof rows)[number]) {
      const target = comment.replyToId && !comment.isDeleted ? quotes.get(comment.replyToId) : null
      return {
        ...comment,
        quote: target && target.parentId === comment.parentId ? { name: target.name, body: target.body } : null,
        body: comment.isDeleted ? '' : comment.body,
        userId: comment.isDeleted ? null : comment.userId,
        user: comment.isDeleted ? null : comment.user,
      }
    }

    return {
      comments: page.items.map((comment) => {
        const thread = repliesByParent.get(comment.id)
        if (!thread) return presentComment(comment)
        const { items, nextCursor } = replyPagination.getPage(thread)

        return {
          ...presentComment(comment),
          replies: { comments: items.map((item) => presentComment(item)), nextCursor },
        }
      }),
      nextCursor: page.nextCursor,
    }
  })

const counts = publicQuery
  .input(PostSlugInputSchema)
  .output(CommentCountsSchema)
  .handler(async ({ input, context }) => {
    requirePublishedPost(context, input.slug)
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
    const post = requirePublishedPost(context, input.slug, input.locale)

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
          notificationLocale: input.notificationLocale ?? input.locale,
        })
        .returning()
      if (!created) throw new ORPCError('INTERNAL_SERVER_ERROR')
      return created
    })

    void notifyComment(context, comment, post)

    return { id: comment.id }
  })

const remove = protectedProcedure
  .input(CommentIdInputSchema)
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
  .output(z.object({ liked: z.boolean(), likeCount: z.number() }))
  .handler(async ({ input, context }) => {
    return context.db.transaction(async (tx) => {
      const [comment] = await tx.select().from(comments).where(eq(comments.id, input.id)).for('update')
      if (!comment || comment.isDeleted) throw new ORPCError('NOT_FOUND')
      requirePublishedPost(context, comment.postSlug)
      const userId = context.session.user.id
      const write =
        input.isLike === null
          ? tx.delete(commentVotes).where(and(eq(commentVotes.userId, userId), eq(commentVotes.commentId, input.id)))
          : tx
              .insert(commentVotes)
              .values({ userId, commentId: input.id, isLike: input.isLike })
              .onConflictDoUpdate({
                target: [commentVotes.userId, commentVotes.commentId],
                set: { isLike: input.isLike },
              })
      await write

      const [result] = await tx
        .select({ total: count() })
        .from(commentVotes)
        .where(and(eq(commentVotes.commentId, input.id), eq(commentVotes.isLike, true)))

      return { liked: input.isLike === true, likeCount: result?.total ?? 0 }
    })
  })

export const commentsRouter = {
  list,
  counts,
  create,
  delete: remove,
  vote,
}
