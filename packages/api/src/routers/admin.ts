import type { Database } from '@nelsonlaidev/db'

import { sessions, users } from '@nelsonlaidev/db/schema/auth'
import { comments } from '@nelsonlaidev/db/schema/comments'
import { guestbookMessages as messages } from '@nelsonlaidev/db/schema/guestbook'
import { moderationLogs } from '@nelsonlaidev/db/schema/moderation'
import { ORPCError } from '@orpc/server'
import { and, asc, count, desc, eq, ilike, inArray, isNotNull, or, sql } from 'drizzle-orm'
import * as z from 'zod'

import { getPostTotals } from '../lib/posts'
import { adminProcedure, adminQuery } from '../procedures'
import {
  DirectoryInputSchema,
  directoryTabs,
  DirectoryTotalsSchema,
  ListCommentsOutputSchema,
  ListUsersOutputSchema,
  ModerateInputSchema,
  RecentActivityInputSchema,
  RecentActivityOutputSchema,
  StatsOutputSchema,
  TrendsInputSchema,
  TrendsOutputSchema,
} from '../schema/admin'
import { guestbookAuthor } from './guestbook'

async function directoryDays(db: Database, table: typeof comments | typeof users) {
  const rows = await db.execute<{ date: string; value: number }>(sql`
    WITH days AS (
      SELECT (now() AT TIME ZONE 'Asia/Hong_Kong')::date - n AS day
      FROM generate_series(0, 13) AS n
    ), totals AS (
      SELECT (${table.createdAt} AT TIME ZONE 'Asia/Hong_Kong')::date AS day, count(*)::int AS value
      FROM ${table}
      WHERE ${table.createdAt} >= (SELECT min(day) FROM days)::timestamp AT TIME ZONE 'Asia/Hong_Kong'
      GROUP BY 1
    )
    SELECT days.day::text AS date, coalesce(totals.value, 0) AS value
    FROM days LEFT JOIN totals USING (day)
    ORDER BY days.day
  `)

  return rows.rows
}

const activityUserColumns = {
  id: users.id,
  name: users.name,
  role: users.role,
  avatarSeed: users.avatarSeed,
}

const commentColumns = {
  id: comments.id,
  body: comments.body,
  postSlug: comments.postSlug,
  parentId: comments.parentId,
  userId: comments.userId,
  isDeleted: comments.isDeleted,
  createdAt: comments.createdAt,
  updatedAt: comments.updatedAt,
}

function getSearchPattern(query = '') {
  const escaped = query.replaceAll(/[\\%_]/g, '\\$&')

  return `%${escaped}%`
}

const commentTotals = adminQuery.output(DirectoryTotalsSchema).handler(async ({ context }) => {
  const [[totals], days] = await Promise.all([
    context.db
      .select({
        all: count(),
        [directoryTabs.replies]: count(comments.parentId),
        [directoryTabs.deleted]: sql<number>`count(*) filter(where ${comments.isDeleted})::int`,
      })
      .from(comments),
    directoryDays(context.db, comments),
  ])
  if (!totals) throw new ORPCError('INTERNAL_SERVER_ERROR')
  return { ...totals, days }
})

const listComments = adminQuery
  .input(DirectoryInputSchema)
  .output(ListCommentsOutputSchema)
  .handler(async ({ input, context }) => {
    const { query, scope, tab, order, user, limit, page } = input
    const pattern = getSearchPattern(query)
    const titleQuery = query?.toLowerCase()
    const matchingPostSlugs = titleQuery
      ? context
          .getPosts()
          .filter((post) => post.title.toLowerCase().includes(titleQuery))
          .map((post) => post.slug)
      : []
    const titleMatch = matchingPostSlugs.length > 0 ? inArray(comments.postSlug, matchingPostSlugs) : undefined
    const chronological = order === 'old' ? asc(comments.createdAt) : desc(comments.createdAt)
    const where = and(
      query
        ? or(
            ilike(users.name, pattern),
            ilike(comments.body, pattern),
            ilike(comments.id, pattern),
            ilike(comments.postSlug, pattern),
            titleMatch,
          )
        : undefined,
      user ? eq(comments.userId, user) : undefined,
      tab === directoryTabs.replies ? isNotNull(comments.parentId) : undefined,
      tab === directoryTabs.deleted ? eq(comments.isDeleted, true) : undefined,
      scope && scope !== 'all' ? eq(comments.postSlug, scope) : undefined,
    )

    const parentId = sql`coalesce(${comments.replyToId}, ${comments.parentId})`
    const [matchingComments, [filtered], [author]] = await Promise.all([
      context.db
        .select({
          ...commentColumns,
          user: { ...activityUserColumns, email: users.email },
          parentName: sql<string | null>`(
            select author.name from comments original
            join users author on author.id = original.user_id
            where original.id = ${parentId}
          )`,
          parentBody: sql<string | null>`(
            select original.body from comments original
            where original.id = ${parentId}
          )`,
        })
        .from(comments)
        .leftJoin(users, eq(comments.userId, users.id))
        .where(where)
        .orderBy(order === 'az' ? asc(users.name) : chronological, desc(comments.id))
        .limit(limit)
        .offset((page - 1) * limit),
      context.db.select({ count: count() }).from(comments).leftJoin(users, eq(comments.userId, users.id)).where(where),

      user ? context.db.select(activityUserColumns).from(users).where(eq(users.id, user)).limit(1) : [],
    ])

    if (!filtered) throw new ORPCError('INTERNAL_SERVER_ERROR')

    return {
      comments: matchingComments,
      author: author ?? null,
      pageCount: Math.ceil(filtered.count / limit),
      totalCount: filtered.count,
    }
  })

const suspended = sql<boolean>`(
      ${users.banned} is true and (${users.banExpires} is null or ${users.banExpires} > now())
    )`

const userTotals = adminQuery.output(DirectoryTotalsSchema).handler(async ({ context }) => {
  const [[totals], days] = await Promise.all([
    context.db
      .select({
        all: count(),
        [directoryTabs.admins]: sql<number>`count(*) filter(where ${users.role}='admin')::int`,
        [directoryTabs.suspended]: sql<number>`count(*) filter(where ${suspended})::int`,
      })
      .from(users),
    directoryDays(context.db, users),
  ])
  if (!totals) throw new ORPCError('INTERNAL_SERVER_ERROR')
  return { ...totals, days }
})

const listUsers = adminQuery
  .input(DirectoryInputSchema)
  .output(ListUsersOutputSchema)
  .handler(async ({ input, context }) => {
    const { query, scope, tab, order, limit, page } = input
    const pattern = getSearchPattern(query)
    const chronological = order === 'old' ? asc(users.createdAt) : desc(users.createdAt)
    const where = and(
      query ? or(ilike(users.name, pattern), ilike(users.email, pattern), ilike(users.id, pattern)) : undefined,
      input.open ? eq(users.id, input.open) : undefined,
      tab === directoryTabs.admins ? eq(users.role, 'admin') : undefined,
      tab === directoryTabs.suspended ? suspended : undefined,
      scope === 'members' ? sql`${users.role} is distinct from 'admin'` : undefined,
      scope === 'active' ? sql`not ${suspended}` : undefined,
    )

    const [matchingUsers, [filtered]] = await Promise.all([
      context.db
        .select({ ...activityUserColumns, email: users.email, createdAt: users.createdAt, banned: suspended })
        .from(users)
        .where(where)
        .orderBy(order === 'az' ? asc(users.name) : chronological, desc(users.id))
        .limit(limit)
        .offset((page - 1) * limit),
      context.db.select({ count: count() }).from(users).where(where),
    ])

    if (!filtered) throw new ORPCError('INTERNAL_SERVER_ERROR')

    return {
      users: matchingUsers,
      pageCount: Math.ceil(filtered.count / limit),
      totalCount: filtered.count,
    }
  })

const moderate = adminProcedure
  .input(ModerateInputSchema)
  .output(z.void())
  .handler(async ({ input, context }) => {
    const { action, id } = input
    const actorId = context.session.user.id

    await context.db.transaction(async (tx) => {
      if (action === 'suspend' || action === 'resume') {
        if (id === actorId) throw new ORPCError('FORBIDDEN')

        const [target] = await tx.select().from(users).where(eq(users.id, id)).for('update')
        if (!target) throw new ORPCError('NOT_FOUND')
        if (target.role && target.role !== 'user') throw new ORPCError('FORBIDDEN')

        const banned = action === 'suspend'
        const activeBan = Boolean(target.banned && (!target.banExpires || target.banExpires > new Date()))
        if (activeBan === banned) return

        await tx.update(users).set({ banned, banReason: null, banExpires: null }).where(eq(users.id, id))
        if (banned) await tx.delete(sessions).where(eq(sessions.userId, id))
      } else {
        const [target] = await tx.select().from(comments).where(eq(comments.id, id)).for('update')
        if (!target) throw new ORPCError('NOT_FOUND')

        const isDeleted = action === 'remove'
        if (target.isDeleted === isDeleted) return
        // A member's own deletion permanently erased the body. Only moderation is reversible.
        if (!target.body) throw new ORPCError('CONFLICT')

        await tx.update(comments).set({ isDeleted }).where(eq(comments.id, id))
      }

      await tx.insert(moderationLogs).values({ actorId, targetId: id, action })
    })
  })

const getStats = adminQuery.output(StatsOutputSchema).handler(async ({ context }) => {
  const [[usersResult], [commentsResult], [messagesResult], postsResult] = await Promise.all([
    context.db.select({ count: count() }).from(users),
    context.db.select({ count: count() }).from(comments),
    context.db.select({ count: count() }).from(messages),
    getPostTotals(context.db),
  ])

  return {
    totalUsers: usersResult?.count ?? 0,
    totalComments: commentsResult?.count ?? 0,
    totalMessages: messagesResult?.count ?? 0,
    totalViews: postsResult.views,
    totalLikes: postsResult.likes,
  }
})

const getRecentActivity = adminQuery
  .input(RecentActivityInputSchema.optional())
  .output(RecentActivityOutputSchema)
  .handler(async ({ context, input }) => {
    const limit = 10
    const [recentComments, recentMessages] = await Promise.all([
      input?.filter === 'messages'
        ? []
        : context.db
            .select({
              id: comments.id,
              body: sql<string>`case when ${comments.isDeleted} then '' else ${comments.body} end`,
              postSlug: comments.postSlug,
              parentId: comments.parentId,
              createdAt: comments.createdAt,
              user: activityUserColumns,
            })
            .from(comments)
            .leftJoin(users, eq(comments.userId, users.id))
            .orderBy(desc(comments.createdAt), desc(comments.id))
            .limit(limit),
      input?.filter === 'comments'
        ? []
        : context.db
            .select({ id: messages.id, body: messages.body, createdAt: messages.createdAt, user: guestbookAuthor })
            .from(messages)
            .leftJoin(users, eq(messages.userId, users.id))
            .orderBy(desc(messages.createdAt), desc(messages.id))
            .limit(limit),
    ])

    const activities = [
      ...recentComments.map((comment) => ({ ...comment, type: 'comment' as const })),
      ...recentMessages.map((message) => ({ ...message, type: 'message' as const })),
    ]
      .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)

    return { activities }
  })

const getTrends = adminQuery
  .input(TrendsInputSchema)
  .output(TrendsOutputSchema)
  .handler(async ({ input, context }) => {
    const { days, timezone } = input
    // PostgreSQL interprets signed text zones using POSIX signs. Intervals use ISO signs.
    const zone = /^[+-]/.test(timezone) ? sql`${timezone}::interval` : sql`${timezone}::text`

    const rows = await context.db.execute<{
      date: string
      comments: number
      messages: number
    }>(sql`
      WITH bounds AS (
        SELECT (NOW() AT TIME ZONE ${zone})::date AS today
      ),
      days AS (
        SELECT today - n AS day
        FROM bounds, generate_series(0, ${days} - 1) AS n
      ),
      activity AS (
        SELECT ${comments.createdAt} AS created_at, 'comment' AS kind FROM ${comments}
        UNION ALL
        SELECT ${messages.createdAt} AS created_at, 'message' AS kind FROM ${messages}
      ),
      daily_counts AS (
        SELECT
          (created_at AT TIME ZONE ${zone})::date AS day,
          COUNT(*) FILTER (WHERE kind = 'comment')::int AS comments,
          COUNT(*) FILTER (WHERE kind = 'message')::int AS messages
        FROM activity, bounds
        -- A UTC day on either side covers every offset, including repeated local midnights.
        WHERE created_at >= (today - ${days}::int)::timestamp AT TIME ZONE 'UTC'
          AND created_at < (today + 2)::timestamp AT TIME ZONE 'UTC'
        GROUP BY 1
      )
      SELECT
        days.day::text AS date,
        COALESCE(daily_counts.comments, 0) AS comments,
        COALESCE(daily_counts.messages, 0) AS messages
      FROM days
      LEFT JOIN daily_counts USING (day)
      ORDER BY days.day
    `)

    return rows.rows
  })

export const adminRouter = {
  moderate,
  comment: {
    totals: commentTotals,
    list: listComments,
  },
  user: {
    totals: userTotals,
    list: listUsers,
  },
  stats: getStats,
  recentActivity: getRecentActivity,
  trends: getTrends,
}
