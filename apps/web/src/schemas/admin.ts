import * as z from 'zod'

import { DailyValueSchema } from './dashboard'
import { UserSummarySchema } from './user'

export const directoryPageSizes = [10, 25, 50] as const

// Keep the existing URL and response keys while naming each directory's filters.
export const directoryTabs = {
  admins: 'middle',
  suspended: 'flagged',
  replies: 'middle',
  deleted: 'flagged',
} as const

const PaginationInputSchema = z.object({
  page: z.number().int().min(1).max(1_000_000).default(1),
  limit: z.number().int().min(1).max(100).default(directoryPageSizes[0]),
})

export const DirectorySearchSchema = z.object({
  tab: z.enum(['all', 'middle', 'flagged']).optional(),
  scope: z.string().max(180).optional(),
  user: z.string().max(128).optional(),
  open: z.string().max(128).optional(),
  order: z.enum(['new', 'old', 'az']).optional(),
  page: z.number().int().min(1).max(1_000_000).optional(),
  limit: z.literal(directoryPageSizes).optional(),
})

export const DirectoryInputSchema = DirectorySearchSchema.extend({
  ...PaginationInputSchema.shape,
  query: z.string().trim().max(120).optional(),
})

export const ModerateInputSchema = z.object({
  id: z.string().min(1).max(128),
  action: z.enum(['suspend', 'resume', 'remove', 'restore']),
})

export const DirectoryTotalsSchema = z.object({
  all: z.number(),
  middle: z.number(),
  flagged: z.number(),
  days: z.array(DailyValueSchema),
})

export const ListCommentsOutputSchema = z.object({
  author: UserSummarySchema.nullable(),
  comments: z.array(
    z.object({
      id: z.string(),
      body: z.string(),
      postSlug: z.string(),
      parentId: z.string().nullable(),
      parentBody: z.string().nullable(),
      parentName: z.string().nullable(),
      userId: z.string().nullable(),
      isDeleted: z.boolean(),
      createdAt: z.date(),
      updatedAt: z.date(),
      user: UserSummarySchema.extend({ email: z.string() }).nullable(),
    }),
  ),
  pageCount: z.number(),
  totalCount: z.number(),
})

export const ListUsersOutputSchema = z.object({
  users: z.array(
    UserSummarySchema.extend({
      email: z.string(),
      banned: z.boolean(),
      createdAt: z.date(),
    }),
  ),
  pageCount: z.number(),
  totalCount: z.number(),
})

export const StatsOutputSchema = z.object({
  totalUsers: z.number(),
  totalComments: z.number(),
  totalMessages: z.number(),
  totalViews: z.number(),
  totalLikes: z.number(),
})

export const RecentActivityInputSchema = z.object({ filter: z.enum(['comments', 'messages']).optional() })

export const RecentActivityOutputSchema = z.object({
  activities: z.array(
    z.discriminatedUnion('type', [
      z.object({
        type: z.literal('comment'),
        parentId: z.string().nullable(),
        id: z.string(),
        body: z.string(),
        user: UserSummarySchema.nullable(),
        postSlug: z.string(),
        createdAt: z.date(),
      }),
      z.object({
        type: z.literal('message'),
        id: z.string(),
        body: z.string(),
        user: UserSummarySchema,
        createdAt: z.date(),
      }),
    ]),
  ),
})

export const TrendsInputSchema = z.object({
  days: z.number().int().min(1).max(365),
  timezone: z
    .string()
    .max(100)
    .transform((timezone, ctx) => {
      try {
        return Intl.DateTimeFormat('en-US', { timeZone: timezone }).resolvedOptions().timeZone
      } catch {
        ctx.issues.push({ code: 'custom', input: timezone, message: 'Invalid time zone' })
        return z.NEVER
      }
    }),
})

export const TrendsOutputSchema = z.array(
  z.object({
    date: z.string(),
    comments: z.number(),
    messages: z.number(),
  }),
)
