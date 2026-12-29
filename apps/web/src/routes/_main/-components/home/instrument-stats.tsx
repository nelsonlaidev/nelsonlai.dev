import { cn } from '@nelsonlaidev/ui/cn'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { actionStyle, primaryActionStyle } from '@/components/action-styles'
import { orpc } from '@/lib/orpc-client'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export function useInstrumentStats(enabled: boolean) {
  const options = {
    enabled,
    retry: false,
    staleTime: 300_000,
    refetchInterval: 300_000,
    meta: { errorHandledLocally: true },
  }
  const total = useQuery(orpc.wakatime.stats.queryOptions(options))
  const week = useQuery(orpc.wakatime.week.queryOptions(options))
  const github = useQuery(orpc.github.stats.queryOptions(options))
  const views = useQuery(orpc.posts.totals.queryOptions(options))
  const sources = [total, week, github, views]

  const locale = getLocale()
  const codingUrl = 'https://wakatime.com/@nelsonlaidev'
  const hourFormat = { style: 'unit', unit: 'hour', unitDisplay: 'narrow' } as const
  const minuteFormat = { ...hourFormat, unit: 'minute' }
  const minutes = week.data ? Math.round(week.data.hours * 60) : undefined
  const weekly =
    minutes === undefined
      ? undefined
      : `${Math.floor(minutes / 60).toLocaleString(locale, hourFormat)} ${(minutes % 60).toLocaleString(locale, minuteFormat)}`

  const metrics = [
    {
      id: 'hours',
      label: m.dashboard_stat_coding_hours(),
      value: total.data?.hours.toLocaleString(locale, hourFormat),
      provider: 'WakaTime',
      query: total,
      url: codingUrl,
    },
    {
      id: 'week',
      label: m.studio_week(),
      value: weekly,
      provider: 'WakaTime',
      query: week,
      url: codingUrl,
    },
    {
      id: 'stars',
      label: m.dashboard_stat_github_stars(),
      value: github.data?.stars.toLocaleString(locale),
      provider: 'GitHub',
      query: github,
      url: `${SITE.socials.github}?tab=repositories`,
    },
    {
      id: 'followers',
      label: m.dashboard_stat_github_followers(),
      value: github.data?.followers.toLocaleString(locale),
      provider: 'GitHub',
      query: github,
      url: `${SITE.socials.github}?tab=followers`,
    },
    {
      id: 'views',
      label: m.dashboard_stat_blog_total_views(),
      value: views.data?.views.toLocaleString(locale),
      provider: m.nav_blog(),
      query: views,
      url: '/blog',
    },
  ] as const

  return {
    metrics,
    refreshing: sources.some((source) => source.isFetching),
    refresh: () => {
      for (const source of sources) void source.refetch()
    },
  }
}

type InstrumentStats = ReturnType<typeof useInstrumentStats>
export type InstrumentMetric = InstrumentStats['metrics'][number]

export function getMetricText(metric: InstrumentMetric) {
  if (metric.value !== undefined) return metric.value
  if (metric.query.isPending) return m.nav_loading()
  return metric.query.data === null ? m.common_not_connected() : m.nav_unavailable()
}

export function InstrumentReport(props: { stats: InstrumentStats; active: InstrumentMetric['id'] }) {
  const { stats, active } = props
  const { metrics, refreshing, refresh } = stats
  const locale = getLocale()

  return (
    <>
      <div className='my-[1.4rem] grid border-t'>
        {metrics.map((metric) => {
          const { id, label, value, provider, query, url } = metric
          const checked = query.data && 'checkedAt' in query.data ? query.data.checkedAt : query.dataUpdatedAt

          return (
            <div
              key={id}
              aria-current={id === active || undefined}
              className='relative grid min-h-17 grid-cols-[1fr_auto] items-center gap-[.6rem] border-b aria-current:before:absolute aria-current:before:-left-3.25 aria-current:before:h-5 aria-current:before:w-1 aria-current:before:rounded-[3px] aria-current:before:bg-orange max-[561px]:min-h-18'
            >
              <div className='[&>a]:block [&>a]:font-[520] [&>a]:underline-offset-3 [&>a:hover]:underline'>
                {url === '/blog' ? <Link to='/blog'>{label}</Link> : <ExternalLink href={url}>{label}</ExternalLink>}
                <small className='block text-[.81rem] text-muted-foreground'>
                  {provider}
                  {value &&
                    checked > 0 &&
                    ` · ${m.dashboard_checked()} ${new Date(checked).toLocaleString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`}
                </small>
              </div>
              <output
                aria-busy={query.isPending}
                data-metric-ready={query.isPending ? undefined : ''}
                className={cn(
                  'text-right max-[561px]:max-w-32',
                  value
                    ? 'font-mono text-[.97rem]/[normal] font-emphasis'
                    : 'text-[.85rem]/[normal] text-muted-foreground',
                )}
              >
                {getMetricText(metric)}
              </output>
            </div>
          )
        })}
      </div>
      <div className='flex flex-wrap items-center justify-between gap-[.82rem] max-[921px]:gap-2.5'>
        <button
          type='button'
          className={cn(actionStyle, 'disabled:cursor-wait disabled:opacity-55')}
          disabled={refreshing}
          onClick={refresh}
        >
          {refreshing ? m.nav_loading() : m.dashboard_refresh()}
        </button>
        <Link className={primaryActionStyle} to='/dashboard'>
          {m.nav_dashboard()}
        </Link>
      </div>
    </>
  )
}
