import * as z from 'zod'

import { locales } from '../locales'

export const MAX_POST_LIKES = 3

export const PostSlugInputSchema = z.object({
  slug: z.string().trim().min(1).max(200),
})

export const PostLikesSchema = z.object({
  likes: z.number().int().nonnegative(),
  currentUserLikes: z.number().int().min(0).max(MAX_POST_LIKES),
})

export const LikePostInputSchema = PostSlugInputSchema.extend({
  value: z.number().int().min(1).max(MAX_POST_LIKES),
})

export const PostStatsInputSchema = z.object({
  slugs: z.array(z.string().trim().min(1)).max(50),
})

export const PostStatsListSchema = z.array(
  z.object({
    slug: z.string(),
    likes: z.number().int().nonnegative(),
    views: z.number().int().nonnegative(),
  }),
)

export const PopularPostsInputSchema = z.object({ locale: z.enum(locales) })

export const PopularPostsSchema = z.array(
  PostStatsListSchema.element.pick({ slug: true, views: true }).extend({ title: z.string() }),
)

export const PostTotalsSchema = z.object({
  likes: z.number().int().nonnegative(),
  views: z.number().int().nonnegative(),
})
