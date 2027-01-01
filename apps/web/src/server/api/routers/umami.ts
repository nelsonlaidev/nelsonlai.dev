import { createRange } from '@nelsonlaidev/utils'
import * as z from 'zod'

import { ENV } from '@/env'
import { TrafficSchema } from '@/schemas/dashboard'
import { createCache } from '@/server/cache'

import { dashboardRange } from '../lib/dashboard-range'
import { publicQuery } from '../procedures'

const trafficCache = createCache('umami:traffic', TrafficSchema, 15 * 60)

const Metric = z.object({ x: z.string().nullable(), y: z.number() })
const Stats = z.object({ visitors: z.union([z.number(), z.object({ value: z.number() })]) })

const traffic = publicQuery.output(TrafficSchema.nullable()).handler(async () => {
  const { UMAMI_URL: host, UMAMI_WEBSITE_ID: id, UMAMI_API_TOKEN: token } = ENV

  if (!host || !id || !token) return null

  const base = host.replace(/\/$/, '')
  const now = Date.now()
  const { start, end } = dashboardRange(180, now)
  const key = `${id}:${end}`
  return trafficCache.getOrLoad(key, async () => {
    const period = dashboardRange(30, now)

    async function getAggregate(path: string, since: string, options: Record<string, string> = {}) {
      const params = new URLSearchParams({
        startAt: String(Date.parse(`${since}T00:00:00+08:00`)),
        endAt: String(now),
        timezone: 'Asia/Hong_Kong',
        ...options,
      })
      const response = await fetch(`${base}/api/websites/${id}/${path}?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(10_000),
        redirect: 'error',
      })
      if (!response.ok) throw new Error(`Umami API error: ${response.status}`)

      return response.json()
    }

    const [history, summary, metrics] = await Promise.all([
      getAggregate('pageviews', start, { unit: 'day' }),
      getAggregate('stats', period.start),
      getAggregate('metrics', period.start, { type: 'referrer', limit: '100' }),
    ])

    const { pageviews } = z.object({ pageviews: z.array(Metric) }).parse(history)
    const { visitors } = Stats.parse(summary)
    // Keep the reporting window bounded by the first observation. Never
    // manufacture a previous period for sites that started tracking recently.
    const daily = new Map(pageviews.map((row) => [row.x?.slice(0, 10), row.y]))
    const dates = createRange(180).map((i) => new Date(Date.parse(start) + i * 86_400_000).toISOString().slice(0, 10))
    const first = dates.findIndex((date) => daily.has(date))
    const referrers = new Map<string, number>()

    for (const row of z.array(Metric).parse(metrics)) {
      const name = (row.x ?? '').replace(/^https?:\/\//, '').split(/[/?#]/)[0] ?? ''
      if (name.includes('@')) continue

      referrers.set(name, (referrers.get(name) ?? 0) + row.y)
    }

    const result = TrafficSchema.parse({
      checkedAt: now,
      days: first === -1 ? [] : dates.slice(first).map((date) => ({ date, value: daily.get(date) ?? 0 })),
      visitors: typeof visitors === 'number' ? visitors : visitors.value,
      referrers: Array.from(referrers, ([name, value]) => ({ name, value }))
        .toSorted((a, b) => b.value - a.value)
        .slice(0, 4),
    })

    return result
  })
})

export const umamiRouter = { traffic }
