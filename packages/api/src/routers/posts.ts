import { postLikes, posts } from '@nelsonlaidev/db/schema/posts'
import { ORPCError } from '@orpc/server'
import { and, eq, sql } from 'drizzle-orm'

import { getAnonymousKey } from '../lib/anonymous-key'
import { ensurePostRow, getPostTotals, requirePublishedPost } from '../lib/posts'
import { publicProcedure, publicQuery } from '../procedures'
import {
  LikePostInputSchema,
  MAX_POST_LIKES,
  PopularPostsInputSchema,
  PopularPostsSchema,
  PostLikesSchema,
  PostSlugInputSchema,
  PostStatsInputSchema,
  PostStatsListSchema,
  PostTotalsSchema,
} from '../schema/posts'

const incrementView = publicProcedure
  .input(PostSlugInputSchema)
  .output(PostStatsListSchema.element)
  .handler(async ({ input, context }) => {
    requirePublishedPost(context, input.slug)

    const [post] = await context.db
      .insert(posts)
      .values({ slug: input.slug, views: 1 })
      .onConflictDoUpdate({ target: posts.slug, set: { views: sql`${posts.views} + 1` } })
      .returning({ slug: posts.slug, views: posts.views, likes: posts.likes })

    if (!post) {
      throw new ORPCError('INTERNAL_SERVER_ERROR')
    }

    return post
  })

const getLikes = publicQuery
  .input(PostSlugInputSchema)
  .output(PostLikesSchema)
  .handler(async ({ input, context }) => {
    requirePublishedPost(context, input.slug)

    const [post] = await context.db
      .select({
        likes: posts.likes,
        currentUserLikes: sql<number>`coalesce(${postLikes.likeCount}, 0)`.mapWith(Number),
      })
      .from(posts)
      .leftJoin(
        postLikes,
        and(eq(postLikes.postSlug, posts.slug), eq(postLikes.anonKey, getAnonymousKey(context.headers))),
      )
      .where(eq(posts.slug, input.slug))

    return post ?? { likes: 0, currentUserLikes: 0 }
  })

const likePost = publicProcedure
  .input(LikePostInputSchema)
  .output(PostLikesSchema)
  .handler(async ({ input, context }) => {
    requirePublishedPost(context, input.slug)

    const anonKey = getAnonymousKey(context.headers)

    return context.db.transaction(async (tx) => {
      await ensurePostRow(tx, input.slug)

      const [record] = await tx
        .insert(postLikes)
        .values({ postSlug: input.slug, anonKey, likeCount: input.value })
        .onConflictDoUpdate({
          target: [postLikes.postSlug, postLikes.anonKey],
          set: { likeCount: sql`${postLikes.likeCount} + ${input.value}` },
          setWhere: sql`${postLikes.likeCount} + ${input.value} <= ${MAX_POST_LIKES}`,
        })
        .returning({ currentUserLikes: postLikes.likeCount })

      if (!record) {
        throw new ORPCError('BAD_REQUEST', { message: `You can only like a post ${MAX_POST_LIKES} times` })
      }

      const [post] = await tx
        .update(posts)
        .set({ likes: sql`${posts.likes} + ${input.value}` })
        .where(eq(posts.slug, input.slug))
        .returning({ likes: posts.likes })

      if (!post) {
        throw new ORPCError('NOT_FOUND')
      }

      return { ...post, ...record }
    })
  })

const getStats = publicQuery
  .input(PostStatsInputSchema)
  .output(PostStatsListSchema)
  .handler(async ({ input, context }) => {
    const published = new Set(context.getPosts().map((post) => post.slug))
    const slugs = input.slugs.filter((slug) => published.has(slug))
    if (slugs.length === 0) return []

    return context.db.query.posts.findMany({
      columns: { slug: true, likes: true, views: true },
      where: { slug: { in: slugs } },
      orderBy: { slug: 'asc' },
    })
  })

const getPopular = publicQuery
  .input(PopularPostsInputSchema)
  .output(PopularPostsSchema)
  .handler(async ({ input, context }) => {
    const editions = context.getPosts().filter((post) => post.locale === input.locale)
    if (editions.length === 0) return []

    const rows = await context.db.query.posts.findMany({
      columns: { slug: true, views: true },
      where: { slug: { in: editions.map((post) => post.slug) } },
    })
    const views = new Map(rows.map((row) => [row.slug, row.views]))

    // Include unread posts and preserve publication order for ties.
    return editions
      .map(({ slug, title }) => ({ slug, title, views: views.get(slug) ?? 0 }))
      .toSorted((a, b) => b.views - a.views)
      .slice(0, 4)
  })

const getTotals = publicQuery.output(PostTotalsSchema).handler(async ({ context }) => getPostTotals(context.db))

export const postsRouter = {
  incrementView,
  likes: getLikes,
  like: likePost,
  stats: getStats,
  popular: getPopular,
  totals: getTotals,
}
