import * as z from 'zod'

import { InfiniteQueryCursorSchema, InfiniteQueryInputSchema } from './pagination'
import { UserSummarySchema } from './user'

export const GUESTBOOK_MESSAGE_MAX_LENGTH = 500

export const CreateGuestbookMessageInputSchema = z.object({
  body: z.string().trim().min(1).max(GUESTBOOK_MESSAGE_MAX_LENGTH),
})

export const GuestbookMessageSchema = z.object({
  id: z.string(),
  body: z.string(),
  userId: z.string(),
  createdAt: z.date(),
})

export const ListGuestbookMessagesInputSchema = InfiniteQueryInputSchema.extend({
  sort: z.enum(['newest', 'oldest']).default('newest'),
  target: z.string().min(1).max(100).optional(),
})

export const ListGuestbookMessagesOutputSchema = z.object({
  total: z.number(),
  messages: z.array(
    GuestbookMessageSchema.extend({
      user: UserSummarySchema,
      visitorPage: z.number(),
      likeCount: z.number(),
      viewerOwnsMessage: z.boolean(),
      viewerHasLiked: z.boolean(),
      reply: z
        .object({
          userId: z.string(),
          name: z.string().nullable(),
          avatarSeed: z.number().nullable(),
          body: z.string(),
          createdAt: z.date(),
        })
        .nullable(),
    }),
  ),
  nextCursor: InfiniteQueryCursorSchema.optional(),
})

export const DeleteGuestbookMessageInputSchema = z.object({
  id: z.string().min(1),
})

export const VisitorsOutputSchema = z.object({
  items: z.array(UserSummarySchema.extend({ userId: z.string(), preview: z.string() })),
  page: z.number().int().nonnegative(),
  pages: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
})
