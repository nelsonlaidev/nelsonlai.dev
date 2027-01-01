import * as z from 'zod'

import { baseLocale, locales } from '@/paraglide/runtime'

import { InfiniteQueryCursorSchema, InfiniteQueryInputSchema } from './pagination'
import { PostSlugInputSchema } from './posts'
import { UserSummarySchema } from './user'

export const COMMENT_MAX_LENGTH = 10_000

export const CommentSchema = z.object({
  id: z.string(),
  body: z.string(),
  postSlug: z.string(),
  parentId: z.string().nullable(),
  replyToId: z.string().nullable(),
  quote: z.object({ name: z.string().nullable(), body: z.string() }).nullable(),
  userId: z.string().nullable(),
  isDeleted: z.boolean(),
  createdAt: z.date(),
  replyCount: z.number().int().nonnegative(),
  likeCount: z.number().int().nonnegative(),
  liked: z.boolean(),
  user: UserSummarySchema.nullable(),
})

export const ListCommentsInputSchema = InfiniteQueryInputSchema.extend({
  ...PostSlugInputSchema.shape,
  parentId: z.string().min(1).max(100).optional(),
  sort: z.enum(['newest', 'oldest']).default('newest'),
  highlightedCommentId: z.string().min(1).max(100).optional(),
  includeReplies: z.boolean().optional(),
})

const ReplyPageSchema = z.object({
  comments: z.array(CommentSchema),
  nextCursor: InfiniteQueryCursorSchema.optional(),
})

export const ListCommentsOutputSchema = ReplyPageSchema.extend({
  comments: z.array(CommentSchema.extend({ replies: ReplyPageSchema.optional() })),
})

export const CreateCommentInputSchema = PostSlugInputSchema.extend({
  body: z.string().trim().min(1).max(COMMENT_MAX_LENGTH),
  parentId: z.string().min(1).max(100).optional(),
  replyToId: z.string().min(1).max(100).optional(),
  locale: z.enum(locales).default(baseLocale),
  notificationLocale: z.enum(locales).optional(),
})

export const CommentIdInputSchema = z.object({
  id: z.string().min(1).max(100),
})

export const VoteCommentInputSchema = CommentIdInputSchema.extend({
  isLike: z.literal(true).nullable(),
})

export const CommentCountsSchema = z.object({
  comments: z.number().int().nonnegative(),
  replies: z.number().int().nonnegative(),
})

export const EmailNotificationPreferencesSchema = z.object({
  commentRepliesEnabled: z.boolean(),
})

export const UnsubscribeTokenInputSchema = z.object({
  token: z.string().min(1).max(4096),
})
