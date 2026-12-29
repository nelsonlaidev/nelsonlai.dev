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

const messageId = z.string().min(1).max(100)

export const ListGuestbookMessagesInputSchema = InfiniteQueryInputSchema.extend({
  sort: z.enum(['newest', 'oldest']).default('newest'),
  target: messageId.optional(),
})

export const GuestbookReplySchema = z.object({
  userId: z.string(),
  name: z.string().nullable(),
  avatarSeed: z.number().nullable(),
  body: z.string(),
  createdAt: z.date(),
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
      reply: GuestbookReplySchema.nullable(),
    }),
  ),
  nextCursor: InfiniteQueryCursorSchema.optional(),
})

export const GuestbookMessageIdInputSchema = z.object({
  id: messageId,
})

export const VisitorsOutputSchema = z.object({
  items: z.array(UserSummarySchema.omit({ id: true }).extend({ messageId, userId: z.string(), preview: z.string() })),
  page: z.number().int().nonnegative(),
  pages: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
})
