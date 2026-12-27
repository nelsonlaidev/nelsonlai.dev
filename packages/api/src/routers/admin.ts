import { sessions, users } from '@nelsonlaidev/db/schema/auth'
import { comments } from '@nelsonlaidev/db/schema/comments'
import { guestbookMessages as messages } from '@nelsonlaidev/db/schema/guestbook'
import { moderationLogs } from '@nelsonlaidev/db/schema/moderation'
import { posts } from '@nelsonlaidev/db/schema/posts'
import { ORPCError } from '@orpc/server'
import { and, asc, count, desc, eq, ilike, inArray, isNotNull, or, sql, sum } from 'drizzle-orm'
import * as z from 'zod'

import { adminProcedure, adminQuery } from '../procedures'
import {
  DirectoryInputSchema,
  ListCommentsOutputSchema,
  ListUsersOutputSchema,
  ModerateInputSchema,
  RecentActivityOutputSchema,
  StatsOutputSchema,
  TrendsInputSchema,
  TrendsOutputSchema,
} from '../schema/admin'
import { guestbookAuthor } from './guestbook'

const today = sql`(now() at time zone 'Asia/Hong_Kong')::date`
const firstDay = sql`((${today} - 13)::timestamp at time zone 'Asia/Hong_Kong')`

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

const listComments = adminQuery
  .input(DirectoryInputSchema)
  .output(ListCommentsOutputSchema)
  .handler(async ({ input, context }) => {
    const { query, scope, tab, order, user, limit, page } = input
    const pattern = getSearchPattern(query)
    const posts = query
      ? context
          .getPosts()
          .filter((post) => post.title.toLowerCase().includes(query.toLowerCase()))
          .map((post) => post.slug)
      : []
    const matchingSlugs = posts.length > 0 ? inArray(comments.postSlug, posts) : undefined
    const chronological = order === 'old' ? asc(comments.createdAt) : desc(comments.createdAt)
    const where = and(
      query
        ? or(
            ilike(users.name, pattern),
            ilike(comments.body, pattern),
            ilike(comments.id, pattern),
            ilike(comments.postSlug, pattern),
            matchingSlugs,
          )
        : undefined,
      user ? eq(comments.userId, user) : undefined,
      tab === 'middle' ? isNotNull(comments.parentId) : undefined,
      tab === 'flagged' ? eq(comments.isDeleted, true) : undefined,
      scope && scope !== 'all' ? eq(comments.postSlug, scope) : undefined,
    )

    const [result, [filtered], [totals], days, [author]] = await Promise.all([
      context.db
        .select({
          ...commentColumns,
          user: { ...activityUserColumns, email: users.email },
          parentName: sql<string | null>`(select author.name from comments original
            join users author on author.id = original.user_id
            where original.id = coalesce(${comments.replyToId}, ${comments.parentId}))`,
          parentBody: sql<
            string | null
          >`(select original.body from comments original where original.id = coalesce(${comments.replyToId},${comments.parentId}))`,
        })
        .from(comments)
        .leftJoin(users, eq(comments.userId, users.id))
        .where(where)
        .orderBy(order === 'az' ? asc(users.name) : chronological, desc(comments.id))
        .limit(limit)
        .offset((page - 1) * limit),
      context.db.select({ count: count() }).from(comments).leftJoin(users, eq(comments.userId, users.id)).where(where),
      context.db
        .select({
          all: count(),
          middle: count(comments.parentId),
          flagged: sql<number>`count(*) filter(where ${comments.isDeleted})::int`,
        })
        .from(comments),
      context.db
        .select({
          age: sql<number>`${today} - (${comments.createdAt} at time zone 'Asia/Hong_Kong')::date`,
          count: count(),
        })
        .from(comments)
        .where(sql`${comments.createdAt} >= ${firstDay}`)
        .groupBy(sql`1`),
      user ? context.db.select(activityUserColumns).from(users).where(eq(users.id, user)).limit(1) : [],
    ])

    if (!totals || !filtered) throw new ORPCError('INTERNAL_SERVER_ERROR')

    return {
      comments: result,
      author: author ?? null,
      pageCount: Math.ceil(filtered.count / limit),
      totalCount: filtered.count,
      ...totals,
      days: Array.from({ length: 14 }, (_, i) => days.find((day) => day.age === 13 - i)?.count ?? 0),
    }
  })

const listUsers = adminQuery
  .input(DirectoryInputSchema)
  .output(ListUsersOutputSchema)
  .handler(async ({ input, context }) => {
    const { query, scope, tab, order, limit, page } = input
    const pattern = getSearchPattern(query)
    const suspended = sql<boolean>`(${users.banned} IS TRUE AND (${users.banExpires} IS NULL OR ${users.banExpires} > now()))`
    const chronological = order === 'old' ? asc(users.createdAt) : desc(users.createdAt)
    const where = and(
      query ? or(ilike(users.name, pattern), ilike(users.email, pattern), ilike(users.id, pattern)) : undefined,
      input.open ? eq(users.id, input.open) : undefined,
      tab === 'middle' ? eq(users.role, 'admin') : undefined,
      tab === 'flagged' ? suspended : undefined,
      scope === 'members' ? sql`${users.role} is distinct from 'admin'` : undefined,
      scope === 'active' ? sql`not ${suspended}` : undefined,
    )

    const [result, [filtered], [totals], days] = await Promise.all([
      context.db
        .select({ ...activityUserColumns, email: users.email, createdAt: users.createdAt, banned: suspended })
        .from(users)
        .where(where)
        .orderBy(order === 'az' ? asc(users.name) : chronological, desc(users.id))
        .limit(limit)
        .offset((page - 1) * limit),
      context.db.select({ count: count() }).from(users).where(where),
      context.db
        .select({
          all: count(),
          middle: sql<number>`count(*) filter(where ${users.role}='admin')::int`,
          flagged: sql<number>`count(*) filter(where ${suspended})::int`,
        })
        .from(users),
      context.db
        .select({
          age: sql<number>`${today} - (${users.createdAt} at time zone 'Asia/Hong_Kong')::date`,
          count: count(),
        })
        .from(users)
        .where(sql`${users.createdAt} >= ${firstDay}`)
        .groupBy(sql`1`),
    ])

    if (!totals || !filtered) throw new ORPCError('INTERNAL_SERVER_ERROR')

    return {
      users: result,
      pageCount: Math.ceil(filtered.count / limit),
      totalCount: filtered.count,
      ...totals,
      days: Array.from({ length: 14 }, (_, i) => days.find((day) => day.age === 13 - i)?.count ?? 0),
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
  const [[usersResult], [commentsResult], [messagesResult], [postsResult]] = await Promise.all([
    context.db.select({ count: count() }).from(users),
    context.db.select({ count: count() }).from(comments),
    context.db.select({ count: count() }).from(messages),
    context.db.select({ totalViews: sum(posts.views), totalLikes: sum(posts.likes) }).from(posts),
  ])

  return {
    totalUsers: usersResult?.count ?? 0,
    totalComments: commentsResult?.count ?? 0,
    totalMessages: messagesResult?.count ?? 0,
    totalViews: Number(postsResult?.totalViews ?? 0),
    totalLikes: Number(postsResult?.totalLikes ?? 0),
  }
})

const getRecentActivity = adminQuery.output(RecentActivityOutputSchema).handler(async ({ context }) => {
  const [recentComments, recentMessages] = await Promise.all([
    context.db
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
      .limit(10),
    context.db
      .select({ id: messages.id, body: messages.body, createdAt: messages.createdAt, user: guestbookAuthor })
      .from(messages)
      .leftJoin(users, eq(messages.userId, users.id))
      .orderBy(desc(messages.createdAt), desc(messages.id))
      .limit(10),
  ])

  const activities = [
    ...recentComments.map((comment) => ({
      type: 'comment' as const,
      id: comment.id,
      body: comment.body,
      user: comment.user,
      postSlug: comment.postSlug,
      parentId: comment.parentId,
      createdAt: comment.createdAt,
    })),
    ...recentMessages.map((message) => ({
      type: 'message' as const,
      id: message.id,
      body: message.body,
      user: message.user,
      createdAt: message.createdAt,
    })),
  ]
    .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 10)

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
    list: listComments,
  },
  user: {
    list: listUsers,
  },
  stats: getStats,
  recentActivity: getRecentActivity,
  trends: getTrends,
}
