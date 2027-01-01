import type { Context } from '../context'

import { ORPCError } from '@orpc/server'
import { Ratelimit } from '@upstash/ratelimit'
import { and, count, desc, eq, notExists, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import * as z from 'zod'

import {
  CreateGuestbookMessageInputSchema,
  GuestbookMessageIdInputSchema,
  GuestbookMessageSchema,
  GuestbookReplySchema,
  ListGuestbookMessagesInputSchema,
  ListGuestbookMessagesOutputSchema,
  VisitorsOutputSchema,
} from '@/schemas/guestbook'
import { db } from '@/server/db'
import { users } from '@/server/db/schema/auth'
import { guestbookLikes, guestbookMessages, guestbookReplies, guestbookVisitors } from '@/server/db/schema/guestbook'
import { checkRateLimit } from '@/server/rate-limit'
import { redis } from '@/server/redis'

import { getAnonymousKey } from '../lib/anonymous-key'
import { sendGuestbookNotification } from '../lib/discord'
import { createTimestampPagination } from '../pagination'
import { adminProcedure, protectedProcedure, publicProcedure, publicQuery } from '../procedures'

const guestbookLimit = new Ratelimit({
  redis,
  prefix: 'guestbook:submit',
  limiter: Ratelimit.slidingWindow(5, '10 m'),
})

const memberGuestbookLimit = new Ratelimit({
  redis,
  prefix: 'guestbook:member',
  limiter: Ratelimit.slidingWindow(10, '10 m'),
})

// Namespace public visitor IDs separately from account IDs. Never expose the ownership credential.
const authorId = sql<string>`coalesce(${guestbookMessages.userId}, 'visitor:' || ${guestbookMessages.visitorId})`
export const guestbookAuthor = {
  id: authorId,
  name: sql<string>`coalesce(${users.name}, 'Visitor #' || to_char(${guestbookMessages.visitorId}, 'FM9999990000'))`,
  avatarSeed: sql<number | null>`${users.avatarSeed}`,
  role: sql<string | null>`${users.role}`,
}

function ownsGuestbookMessage(context: Context) {
  if (context.session) {
    return sql<boolean>`coalesce(${guestbookMessages.userId} = ${context.session.user.id}, false)`
  }

  if (!context.guestbookTokenHash) return sql<boolean>`false`
  return sql<boolean>`exists(
    select 1 from ${guestbookVisitors}
    where ${guestbookVisitors.id} = ${guestbookMessages.visitorId}
      and ${guestbookVisitors.tokenHash} = ${context.guestbookTokenHash}
  )`
}

const VISITORS_PER_PAGE = 14

// One row per visitor, ordered by their newest message. Both views use the same zero-based page.
function recentVisitors(connection: Pick<typeof db, 'selectDistinctOn' | 'select'>) {
  const latest = connection
    .selectDistinctOn([authorId], {
      id: guestbookMessages.id,
      userId: authorId.as('author_id'),
      createdAt: guestbookMessages.createdAt,
    })
    .from(guestbookMessages)
    .orderBy(authorId, desc(guestbookMessages.createdAt), desc(guestbookMessages.id))
    .as('latest')

  const ranked = connection
    .select({
      id: latest.id,
      userId: latest.userId,
      total: sql<number>`count(*) over()`.mapWith(Number).as('visitor_count'),
      position: sql<number>`row_number() over(order by ${latest.createdAt} desc, ${latest.id} desc) - 1`
        .mapWith(Number)
        .as('position'),
    })
    .from(latest)
    .as('ranked')

  // Balance the last two pages, putting the extra visitor on the earlier page.
  // For 29 visitors the page sizes are 14, 8 and 7.
  const lastPage = sql`((${ranked.total} - 1) / ${VISITORS_PER_PAGE})`
  const penultimatePageStart = sql`greatest(0, ${lastPage} - 1) * ${VISITORS_PER_PAGE}`
  const lastPageStart = sql`(${penultimatePageStart} + ${ranked.total} + 1) / 2`

  return connection
    .select({
      id: ranked.id,
      userId: ranked.userId,
      total: ranked.total,
      position: ranked.position,
      lastPage: lastPage.mapWith(Number).as('last_page'),
      page: sql<number>`case
        when ${ranked.position} >= ${lastPageStart} then ${lastPage}
        else ${ranked.position} / ${VISITORS_PER_PAGE}
      end`
        .mapWith(Number)
        .as('visitor_page'),
    })
    .from(ranked)
    .as('visitors')
}

const visitors = publicQuery
  .input(z.object({ page: z.number().int().nonnegative() }))
  .output(VisitorsOutputSchema)
  .handler(async ({ input }) => {
    const recent = recentVisitors(db)
    const rows = await db
      .select({
        page: recent.page,
        lastPage: recent.lastPage,
        total: recent.total,
        visitor: {
          messageId: recent.id,
          userId: recent.userId,
          name: guestbookAuthor.name,
          avatarSeed: users.avatarSeed,
          role: users.role,
          preview: sql<string>`left(${guestbookMessages.body}, 120)`,
        },
      })
      .from(recent)
      .innerJoin(guestbookMessages, eq(guestbookMessages.id, recent.id))
      .leftJoin(users, eq(users.id, guestbookMessages.userId))
      .where(eq(recent.page, sql`least(${input.page}, ${recent.lastPage})`))
      .orderBy(recent.position)

    return {
      items: rows.map((row) => row.visitor),
      page: rows[0]?.page ?? 0,
      pages: (rows[0]?.lastPage ?? 0) + 1,
      total: rows[0]?.total ?? 0,
    }
  })

const listMessages = publicQuery
  .input(ListGuestbookMessagesInputSchema)
  .output(ListGuestbookMessagesOutputSchema)
  .handler(async ({ input, context }) => {
    const pagination = createTimestampPagination(guestbookMessages, input)
    const replyAuthor = alias(users, 'reply_author')

    // Counts and visitor positions must describe the same snapshot, including empty pages.
    return db.transaction(
      async (tx) => {
        const [stats] = await tx.select({ total: count() }).from(guestbookMessages)

        // Apply the cursor and limit before joining visitor ranks, profiles and replies.
        const messageIds = tx
          .select({ id: guestbookMessages.id })
          .from(guestbookMessages)
          .where(input.target ? eq(guestbookMessages.id, input.target) : pagination.where)
          .orderBy(...pagination.orderBy)
          .limit(pagination.limit)
          .as('batch')
        const recent = recentVisitors(tx)

        // The smallest possible first visitor page has eight slots (15 visitors split 8/7).
        // At most one new visitor can occur per message in the newest batch.
        const firstPage =
          input.sort === 'newest' &&
          !input.cursor &&
          !input.target &&
          input.limit <= Math.ceil((VISITORS_PER_PAGE + 1) / 2)
        const query = tx
          .select({
            id: guestbookMessages.id,
            body: guestbookMessages.body,
            userId: authorId,
            createdAt: guestbookMessages.createdAt,
            user: guestbookAuthor,
            viewerOwnsMessage: ownsGuestbookMessage(context),
            reply: {
              userId: guestbookReplies.userId,
              name: sql<string | null>`${replyAuthor.name}`,
              avatarSeed: sql<number | null>`${replyAuthor.avatarSeed}`,
              body: guestbookReplies.body,
              createdAt: guestbookReplies.createdAt,
            },
            visitorPage: firstPage ? sql<number>`0` : recent.page,
            likeCount: sql<number>`(
              select count(*) from ${guestbookLikes}
              where ${guestbookLikes.messageId} = ${guestbookMessages.id}
            )`.mapWith(Number),
            viewerHasLiked: context.session
              ? sql<boolean>`exists (
                  select 1 from ${guestbookLikes}
                  where ${guestbookLikes.messageId} = ${guestbookMessages.id}
                    and ${guestbookLikes.userId} = ${context.session.user.id}
                )`
              : sql<boolean>`false`,
          })
          .from(messageIds)
          .innerJoin(guestbookMessages, eq(guestbookMessages.id, messageIds.id))
          .leftJoin(users, eq(guestbookMessages.userId, users.id))
          .leftJoin(guestbookReplies, eq(guestbookReplies.messageId, guestbookMessages.id))
          .leftJoin(replyAuthor, eq(replyAuthor.id, guestbookReplies.userId))
          .orderBy(...pagination.orderBy)

        const rows = await (firstPage ? query : query.innerJoin(recent, eq(authorId, recent.userId)))
        const { items, nextCursor } = pagination.getPage(rows)

        return {
          messages: items,
          nextCursor,
          total: stats?.total ?? 0,
        }
      },
      { isolationLevel: 'repeatable read', accessMode: 'read only' },
    )
  })

const like = protectedProcedure
  .input(GuestbookMessageIdInputSchema.extend({ liked: z.boolean() }))
  .output(z.object({ viewerHasLiked: z.boolean(), likeCount: z.number().int().nonnegative() }))
  .handler(async ({ context, input }) => {
    const userId = context.session.user.id
    return db.transaction(async (tx) => {
      const [target] = await tx
        .select({ id: guestbookMessages.id })
        .from(guestbookMessages)
        .where(eq(guestbookMessages.id, input.id))
        .for('update')

      if (!target) throw new ORPCError('NOT_FOUND')

      const write = input.liked
        ? tx.insert(guestbookLikes).values({ userId, messageId: input.id }).onConflictDoNothing()
        : tx
            .delete(guestbookLikes)
            .where(and(eq(guestbookLikes.messageId, input.id), eq(guestbookLikes.userId, userId)))

      await write

      const [result] = await tx
        .select({ total: count() })
        .from(guestbookLikes)
        .where(eq(guestbookLikes.messageId, input.id))

      return { viewerHasLiked: input.liked, likeCount: result?.total ?? 0 }
    })
  })

const reply = adminProcedure
  .input(GuestbookMessageIdInputSchema.extend({ body: CreateGuestbookMessageInputSchema.shape.body.nullable() }))
  .output(GuestbookReplySchema.nullable())
  .handler(async ({ context, input }) => {
    const { body, id } = input
    const userId = context.session.user.id

    if (body === null) {
      const [removed] = await db
        .delete(guestbookReplies)
        .where(and(eq(guestbookReplies.messageId, id), eq(guestbookReplies.userId, userId)))
        .returning({ id: guestbookReplies.messageId })

      if (!removed) throw new ORPCError('NOT_FOUND')
      return null
    }

    return db.transaction(async (tx) => {
      const [target] = await tx
        .select({ userId: guestbookMessages.userId })
        .from(guestbookMessages)
        .where(eq(guestbookMessages.id, id))
        .for('update')

      if (!target) throw new ORPCError('NOT_FOUND')
      if (target.userId === userId) throw new ORPCError('BAD_REQUEST')

      const [created] = await tx
        .insert(guestbookReplies)
        .values({ userId, messageId: id, body })
        .onConflictDoNothing()
        .returning({ createdAt: guestbookReplies.createdAt })

      if (!created) throw new ORPCError('CONFLICT')

      const { name, avatarSeed } = context.session.user
      return { body, userId, name, avatarSeed: avatarSeed ?? null, createdAt: created.createdAt }
    })
  })

const createMessage = publicProcedure
  .input(CreateGuestbookMessageInputSchema)
  .output(GuestbookMessageSchema)
  .handler(async ({ input, context }) => {
    const user = context.session?.user
    const tokenHash = context.guestbookTokenHash
    if (!user && !tokenHash) throw new ORPCError('UNAUTHORIZED')

    if (user?.role !== 'admin') {
      const result = user
        ? await checkRateLimit(memberGuestbookLimit, user.id)
        : await checkRateLimit(guestbookLimit, getAnonymousKey(context.headers))

      if (result === 'limited') throw new ORPCError('TOO_MANY_REQUESTS')
      if (result === 'unavailable') throw new ORPCError('SERVICE_UNAVAILABLE')
    }

    const message = await db.transaction(async (tx) => {
      let visitorId: number | undefined
      if (!user && tokenHash) {
        const [visitor] = await tx
          .insert(guestbookVisitors)
          .values({ tokenHash })
          .onConflictDoUpdate({ target: guestbookVisitors.tokenHash, set: { tokenHash } })
          .returning({ id: guestbookVisitors.id })
        if (!visitor) throw new ORPCError('INTERNAL_SERVER_ERROR')
        visitorId = visitor.id
      }
      const [created] = await tx
        .insert(guestbookMessages)
        .values({ body: input.body, userId: user?.id, visitorId })
        .returning({
          id: guestbookMessages.id,
          body: guestbookMessages.body,
          userId: authorId,
          createdAt: guestbookMessages.createdAt,
        })
      if (!created) throw new ORPCError('INTERNAL_SERVER_ERROR')
      return created
    })

    void sendGuestbookNotification()

    return message
  })

const deleteMessage = publicProcedure
  .input(GuestbookMessageIdInputSchema)
  .output(z.void())
  .handler(async ({ input, context }) => {
    const user = context.session?.user
    if (!user && !context.guestbookTokenHash) throw new ORPCError('UNAUTHORIZED')
    await db.transaction(async (tx) => {
      const [deleted] = await tx
        .delete(guestbookMessages)
        .where(
          and(eq(guestbookMessages.id, input.id), user?.role === 'admin' ? undefined : ownsGuestbookMessage(context)),
        )
        .returning({ visitorId: guestbookMessages.visitorId })
      if (!deleted) throw new ORPCError('NOT_FOUND')
      if (deleted.visitorId === null) return
      // Serialize with visitor creation and concurrent deletions before checking for other messages.
      await tx
        .select({ id: guestbookVisitors.id })
        .from(guestbookVisitors)
        .where(eq(guestbookVisitors.id, deleted.visitorId))
        .for('update')
      await tx
        .delete(guestbookVisitors)
        .where(
          and(
            eq(guestbookVisitors.id, deleted.visitorId),
            notExists(
              tx
                .select({ id: guestbookMessages.id })
                .from(guestbookMessages)
                .where(eq(guestbookMessages.visitorId, deleted.visitorId)),
            ),
          ),
        )
    })
  })

export const guestbookRouter = {
  list: listMessages,
  visitors,
  like,
  reply,
  create: createMessage,
  delete: deleteMessage,
}
