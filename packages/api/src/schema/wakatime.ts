import * as z from 'zod'

export const WakatimeStatsSchema = z.object({
  checkedAt: z.number(),
  hours: z.number(),
})
