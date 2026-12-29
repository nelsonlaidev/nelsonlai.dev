import { Buffer } from 'node:buffer'

import * as z from 'zod'

import { cache } from '../cache'
import { ENV } from '../env'
import { dashboardRange } from '../lib/dashboard-range'
import { publicQuery } from '../procedures'
import { CodingSchema, WeekSchema } from '../schema/dashboard'
import { WakatimeStatsSchema } from '../schema/wakatime'

const WakatimeAllTimeResponseSchema = z.object({
  data: z.object({ total_seconds: z.number() }),
})

async function wakatimeRequest(path: string) {
  if (!ENV.WAKATIME_API_KEY) {
    throw new Error('WakaTime is not configured')
  }

  const response = await fetch(`https://wakatime.com/api/v1/users/current/${path}`, {
    headers: { Authorization: `Basic ${Buffer.from(ENV.WAKATIME_API_KEY).toString('base64')}` },
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  })

  if (!response.ok) {
    await response.body?.cancel()
    throw new Error(`WakaTime API error: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

const getStats = publicQuery.output(WakatimeStatsSchema.nullable()).handler(async () => {
  if (!ENV.WAKATIME_API_KEY) return null

  return cache.wakatime.stats.getOrLoad('all-time', async () => {
    const { data } = WakatimeAllTimeResponseSchema.parse(await wakatimeRequest('all_time_since_today'))

    const result = {
      checkedAt: Date.now(),
      hours: Math.round(data.total_seconds / 60 / 60),
    }

    return result
  })
})

const categories = z.array(z.object({ name: z.string(), total_seconds: z.number() }))

const summaries = z.object({
  data: z.array(
    z.object({
      range: z.object({ date: z.iso.date() }),
      grand_total: z.object({ total_seconds: z.number() }),
      languages: categories,
      editors: categories,
    }),
  ),
})

async function getDays(range: { start: string; end: string }) {
  const query = new URLSearchParams({ ...range, timezone: 'Asia/Hong_Kong' })
  const { data } = summaries.parse(await wakatimeRequest(`summaries?${query}`))

  const days = data.toSorted((a, b) => a.range.date.localeCompare(b.range.date))
  const start = Date.parse(range.start)
  const count = (Date.parse(range.end) - start) / 86_400_000 + 1
  if (days.length !== count || days.some((day, i) => Date.parse(day.range.date) !== start + i * 86_400_000)) {
    throw new Error('Incomplete WakaTime reporting period')
  }
  return days
}

const week = publicQuery.output(WeekSchema.nullable()).handler(async () => {
  if (!ENV.WAKATIME_API_KEY) return null

  const range = dashboardRange('week')
  return cache.wakatime.week.getOrLoad(range.end, async () => {
    const days = await getDays(range)

    const result = { ...range, hours: days.reduce((sum, day) => sum + day.grand_total.total_seconds, 0) / 3600 }
    return result
  })
})

const history = publicQuery.output(CodingSchema.nullable()).handler(async () => {
  if (!ENV.WAKATIME_API_KEY) return null

  const now = Date.now()
  const range = dashboardRange(180, now)
  const start = dashboardRange(30, now).start
  return cache.wakatime.history.getOrLoad(range.end, async () => {
    const days = await getDays(range)

    function totals(field: 'languages' | 'editors') {
      const counts = new Map<string, number>()

      for (const day of days) {
        if (day.range.date < start) continue
        for (const entry of day[field]) {
          counts.set(entry.name, (counts.get(entry.name) ?? 0) + entry.total_seconds)
        }
      }

      const total = [...counts.values()].reduce((sum, value) => sum + value, 0)
      if (total === 0) return []

      return Array.from(counts, ([name, value]) => ({ name, value: (value / total) * 100 }))
        .toSorted((a, b) => b.value - a.value)
        .slice(0, 4)
    }

    const result = {
      checkedAt: Date.now(),
      days: days.map((day) => ({ date: day.range.date, value: day.grand_total.total_seconds / 3600 })),
      languages: totals('languages'),
      editors: totals('editors'),
    }

    return result
  })
})

export const wakatimeRouter = { stats: getStats, week, history }
