import * as z from 'zod'

import { cache } from '../cache'
import { ENV } from '../env'
import { octokit } from '../lib/octokit'
import { publicQuery } from '../procedures'
import { ContributionsSchema } from '../schema/dashboard'
import { GithubStatsSchema } from '../schema/github'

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
  const cached = await cache.github.stats.get(GITHUB_USERNAME)
  if (cached !== null) return cached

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

  await cache.github.stats.set(GITHUB_USERNAME, result)

  return result
})

const contributions = publicQuery.output(ContributionsSchema.nullable()).handler(async () => {
  if (!ENV.GITHUB_TOKEN) return null

  const cached = await cache.github.contributions.get(GITHUB_USERNAME)
  if (cached !== null) return cached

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

  await cache.github.contributions.set(GITHUB_USERNAME, result)

  return result
})

export const githubRouter = {
  contributions,
  stats: getStats,
}
