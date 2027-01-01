import * as z from 'zod'

import { ENV } from '@/env'
import { ContributionsSchema } from '@/schemas/dashboard'
import { createCache } from '@/server/cache'

import { octokit } from '../lib/octokit'
import { publicQuery } from '../procedures'

const GithubStatsSchema = z.object({
  stars: z.number().int().nonnegative(),
  checkedAt: z.number(),
  repositories: z.array(z.object({ name: z.string(), url: z.url(), stars: z.number() })),
  followers: z.number().int().nonnegative(),
})

const contributionsCache = createCache('github:contributions:v2', ContributionsSchema.nullable(), 15 * 60)
const statsCache = createCache('github:user:v3', GithubStatsSchema, 60 * 60)

const GITHUB_USERNAME = 'nelsonlaidev'

const calendarSchema = z.object({
  user: z
    .object({
      contributionsCollection: z.object({
        contributionCalendar: ContributionsSchema.pick({ weeks: true }),
      }),
    })
    .nullable(),
})

function getRequestOptions() {
  return {
    headers: { 'X-GitHub-Api-Version': '2026-03-10' },
    request: { signal: AbortSignal.timeout(10_000) },
  }
}

const getStats = publicQuery.output(GithubStatsSchema).handler(async () => {
  return statsCache.getOrLoad(GITHUB_USERNAME, async () => {
    const [repos, { data: user }] = await Promise.all([
      octokit.paginate(octokit.rest.repos.listForUser, {
        username: GITHUB_USERNAME,
        per_page: 100,
        ...getRequestOptions(),
      }),
      octokit.rest.users.getByUsername({
        username: GITHUB_USERNAME,
        ...getRequestOptions(),
      }),
    ])

    const originals = repos.filter((repo) => !repo.fork && !repo.private)

    const result = {
      stars: originals.reduce((total, repo) => total + (repo.stargazers_count ?? 0), 0),
      followers: user.followers,
      checkedAt: Date.now(),
      repositories: originals
        .toSorted((a, b) => (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0))
        .slice(0, 4)
        .map((repo) => ({ name: repo.name, url: repo.html_url, stars: repo.stargazers_count ?? 0 })),
    }

    return result
  })
})

const contributions = publicQuery.output(ContributionsSchema.nullable()).handler(async () => {
  if (!ENV.GITHUB_TOKEN) return null

  return contributionsCache.getOrLoad(GITHUB_USERNAME, async () => {
    const response = await octokit.graphql<unknown>(
      `query Calendar($login:String!){
    user(login:$login){
      contributionsCollection {
        contributionCalendar {
          weeks {
            firstDay
            contributionDays { date weekday contributionCount contributionLevel }
          }
        }
      }
    }
  }`,
      { login: GITHUB_USERNAME, ...getRequestOptions() },
    )

    const { user } = calendarSchema.parse(response)
    if (!user) return null

    const result = {
      checkedAt: Date.now(),
      weeks: user.contributionsCollection.contributionCalendar.weeks,
    }

    return result
  })
})

export const githubRouter = {
  contributions,
  stats: getStats,
}
