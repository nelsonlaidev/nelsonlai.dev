import type { Database } from '@nelsonlaidev/db'
import type { Context } from '../context'

import { users } from '@nelsonlaidev/db/schema/auth'
import {
  guestbookLikes,
  guestbookMessages,
  guestbookReplies,
  guestbookVisitors,
} from '@nelsonlaidev/db/schema/guestbook'
import { checkRateLimit, guestbookLimit, memberGuestbookLimit } from '@nelsonlaidev/kv'
import { ORPCError } from '@orpc/server'
import { and, count, countDistinct, desc, eq, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import * as z from 'zod'

import { getAnonymousKey } from '../lib/anonymous-key'
import { sendGuestbookNotification } from '../lib/discord'
import { createTimestampPagination } from '../pagination'
import { adminProcedure, protectedProcedure, publicProcedure, publicQuery } from '../procedures'
import {
  CreateGuestbookMessageInputSchema,
  DeleteGuestbookMessageInputSchema,
  GuestbookMessageSchema,
  ListGuestbookMessagesInputSchema,
  ListGuestbookMessagesOutputSchema,
  VisitorsOutputSchema,
} from '../schema/guestbook'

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

// A visitor appears once even if they left multiple messages. Keep timestamp ties deterministic.
function recentVisitors(db: Pick<Database, 'selectDistinctOn'>) {
  return db
    .selectDistinctOn([authorId], {
      id: guestbookMessages.id,
      userId: authorId.as('author_id'),
      createdAt: guestbookMessages.createdAt,
    })
    .from(guestbookMessages)
    .orderBy(authorId, desc(guestbookMessages.createdAt), desc(guestbookMessages.id))
    .as('latest')
}

// Spread the last two pages evenly, avoiding a final page with just one face.
function visitorPages(total: number) {
  const pages = Math.max(1, Math.ceil(total / 14))
  const first = Math.max(0, pages - 2) * 14
  const last = first + Math.ceil((total - first) / 2)

  return { pages, first, last }
}

const visitors = publicQuery
  .input(z.object({ page: z.number().int().nonnegative() }))
  .output(VisitorsOutputSchema)
  .handler(async ({ input, context }) => {
    const [result] = await context.db.select({ total: countDistinct(authorId) }).from(guestbookMessages)
    const total = result?.total ?? 0
    const { pages, first, last } = visitorPages(total)
    const page = Math.min(input.page, pages - 1)
    const offset = page === pages - 1 && pages > 1 ? last : page * 14
    const limit = page === pages - 2 ? last - first : 14
    const latest = recentVisitors(context.db)
    const items = await context.db
      .select({
        id: latest.id,
        userId: latest.userId,
        name: guestbookAuthor.name,
        avatarSeed: users.avatarSeed,
        role: users.role,
        preview: sql<string>`left(${guestbookMessages.body}, 120)`,
      })
      .from(latest)
      .innerJoin(guestbookMessages, eq(guestbookMessages.id, latest.id))
      .leftJoin(users, eq(users.id, guestbookMessages.userId))
      .orderBy(desc(latest.createdAt), desc(latest.id))
      .offset(offset)
      .limit(limit)

    return { items, page, pages, total }
  })

const listMessages = publicQuery
  .input(ListGuestbookMessagesInputSchema)
  .output(ListGuestbookMessagesOutputSchema)
  .handler(async ({ input, context }) => {
    const pagination = createTimestampPagination(guestbookMessages, input)
    const replyAuthor = alias(users, 'reply_author')

    // Counts and visitor positions must describe the same snapshot, including empty pages.
    return context.db.transaction(
      async (tx) => {
        const [stats] = await tx.select({ total: count() }).from(guestbookMessages)

        const latest = recentVisitors(tx)
        const ranked = tx
          .select({
            userId: latest.userId,
            visitors: sql<number>`count(*) over()`.mapWith(Number).as('visitor_count'),
            position: sql<number>`row_number() over(order by ${latest.createdAt} desc, ${latest.id} desc) - 1`
              .mapWith(Number)
              .as('position'),
          })
          .from(latest)
          .as('ranked')

        const rows = await tx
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
            visitors: ranked.visitors,
            position: ranked.position,
            likeCount:
              sql<number>`(select count(*) from ${guestbookLikes} where ${guestbookLikes.messageId} = ${guestbookMessages.id})`.mapWith(
                Number,
              ),
            viewerHasLiked: context.session
              ? sql<boolean>`exists(select 1 from ${guestbookLikes} where ${guestbookLikes.messageId} = ${guestbookMessages.id} and ${guestbookLikes.userId} = ${context.session.user.id})`
              : sql<boolean>`false`,
          })
          .from(guestbookMessages)
          .leftJoin(users, eq(guestbookMessages.userId, users.id))
          .innerJoin(ranked, eq(authorId, ranked.userId))
          .leftJoin(guestbookReplies, eq(guestbookReplies.messageId, guestbookMessages.id))
          .leftJoin(replyAuthor, eq(replyAuthor.id, guestbookReplies.userId))
          .where(input.target ? eq(guestbookMessages.id, input.target) : pagination.where)
          .orderBy(...pagination.orderBy)
          .limit(pagination.limit)

        const { pages, first, last } = visitorPages(rows[0]?.visitors ?? 0)
        const { items, nextCursor } = pagination.getPage(rows)

        return {
          messages: items.map(({ position, visitors: _visitors, ...message }) => ({
            ...message,
            visitorPage:
              pages === 1 || position < first ? Math.floor(position / 14) : pages - 2 + Number(position >= last),
          })),
          nextCursor,
          total: stats?.total ?? 0,
        }
      },
      { isolationLevel: 'repeatable read', accessMode: 'read only' },
    )
  })

const like = protectedProcedure
  .input(DeleteGuestbookMessageInputSchema.extend({ liked: z.boolean() }))
  .output(z.void())
  .handler(async ({ context, input }) => {
    const userId = context.session.user.id
    await context.db.transaction(async (tx) => {
      const [target] = await tx
        .select({ id: guestbookMessages.id })
        .from(guestbookMessages)
        .where(eq(guestbookMessages.id, input.id))
        .for('update')

      if (!target) throw new ORPCError('NOT_FOUND')

      if (input.liked) {
        await tx.insert(guestbookLikes).values({ userId, messageId: input.id }).onConflictDoNothing()
        return
      }
      await tx
        .delete(guestbookLikes)
        .where(and(eq(guestbookLikes.messageId, input.id), eq(guestbookLikes.userId, userId)))
    })
  })

const reply = adminProcedure
  .input(DeleteGuestbookMessageInputSchema.extend({ body: CreateGuestbookMessageInputSchema.shape.body.nullable() }))
  .output(z.void())
  .handler(async ({ context, input }) => {
    const { body, id } = input
    const userId = context.session.user.id

    if (body === null) {
      const [removed] = await context.db
        .delete(guestbookReplies)
        .where(and(eq(guestbookReplies.messageId, id), eq(guestbookReplies.userId, userId)))
        .returning({ id: guestbookReplies.messageId })

      if (!removed) throw new ORPCError('NOT_FOUND')
      return
    }

    await context.db.transaction(async (tx) => {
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
        .returning({ id: guestbookReplies.messageId })

      if (!created) throw new ORPCError('CONFLICT')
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

    const message = await context.db.transaction(async (tx) => {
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

    const name = user?.name ?? `Visitor #${message.userId.slice('visitor:'.length).padStart(4, '0')}`
    void sendGuestbookNotification(message.body, name, user?.image ?? null)

    return message
  })

const deleteMessage = publicProcedure
  .input(DeleteGuestbookMessageInputSchema)
  .output(z.void())
  .handler(async ({ input, context }) => {
    const user = context.session?.user
    if (!user && !context.guestbookTokenHash) throw new ORPCError('UNAUTHORIZED')
    const deleted = await context.db
      .delete(guestbookMessages)
      .where(
        and(eq(guestbookMessages.id, input.id), user?.role === 'admin' ? undefined : ownsGuestbookMessage(context)),
      )
      .returning({ id: guestbookMessages.id })

    if (deleted.length === 0) {
      throw new ORPCError('NOT_FOUND')
    }
  })

export const guestbookRouter = {
  list: listMessages,
  visitors,
  like,
  reply,
  create: createMessage,
  delete: deleteMessage,
}
