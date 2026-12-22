import * as z from 'zod'

export const GithubStatsSchema = z.object({
  stars: z.number().int().nonnegative(),
  checkedAt: z.number(),
  repositories: z.array(z.object({ name: z.string(), url: z.url(), stars: z.number() })),
  followers: z.number().int().nonnegative(),
})
