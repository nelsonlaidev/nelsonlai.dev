import * as z from 'zod'

export const UserSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  avatarSeed: z.number().nullable(),
  role: z.string().nullable(),
})
