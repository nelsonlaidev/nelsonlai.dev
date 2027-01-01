import * as z from 'zod'

import { avatarSeedCount } from '@/lib/pixel-avatar'

export const AccountSessionsSchema = z.array(
  z.object({
    id: z.string(),
    ipAddress: z.string().nullable(),
    userAgent: z.string().nullable(),
    updatedAt: z.date(),
    isCurrentSession: z.boolean(),
    location: z.string().nullable(),
  }),
)

export const RevokeSessionInputSchema = z.object({
  id: z.string().min(1),
})

export const UpdateAvatarInputSchema = z.object({
  avatarSeed: z
    .number()
    .int()
    .min(0)
    .max(avatarSeedCount - 1)
    .nullable(),
})
