import * as z from 'zod'

export const DailyValueSchema = z.object({ date: z.iso.date(), value: z.number().nonnegative() })
const metric = z.object({ name: z.string(), value: z.number().nonnegative() })

const historySchema = z.object({
  checkedAt: z.number(),
  days: z.array(DailyValueSchema),
})

export const ContributionsSchema = z.object({
  checkedAt: z.number(),
  weeks: z.array(
    z.object({
      firstDay: z.iso.date(),
      contributionDays: z.array(
        z.object({
          date: z.iso.date(),
          weekday: z.int().min(0).max(6),
          contributionCount: z.int().nonnegative(),
          contributionLevel: z.enum(['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']),
        }),
      ),
    }),
  ),
})

export const TrafficSchema = historySchema.extend({
  visitors: z.number().nonnegative(),
  referrers: z.array(metric),
})

const percentage = metric.extend({ value: z.number().min(0).max(100) })
export const CodingSchema = historySchema.extend({
  languages: z.array(percentage),
  editors: z.array(percentage),
})

export const WeekSchema = z.object({ hours: z.number(), start: z.iso.date(), end: z.iso.date() })

export const TopTracksSchema = z.array(
  z.object({
    title: z.string(),
    artist: z.string(),
    songUrl: z.url(),
    imageUrl: z.url().nullable(),
  }),
)

export const TopArtistsSchema = z.array(z.object({ name: z.string(), url: z.url(), imageUrl: z.url().nullable() }))
