import { SiGithub } from '@icons-pack/react-simple-icons'
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { BookOpenIcon, ChartColumnIcon, ClockIcon, HeartIcon } from 'lucide-react'

import { LoadingStatus } from '@/components/loading-status'
import { orpc } from '@/lib/orpc-client'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const dashboardQueryOptions = {
  retry: false,
  refetchOnWindowFocus: false,
  meta: { errorHandledLocally: true },
} as const

type Stat = {
  title: string
  field: 'hours' | 'views' | 'followers' | 'stars' | 'likes'
  url: string
  icon: typeof ClockIcon | typeof SiGithub
  suffix?: string
}

export function useDashboardStats(enabled: boolean) {
  const options = { ...dashboardQueryOptions, enabled }
  const totals = useQuery(orpc.posts.totals.queryOptions(options))
  const coding = useQuery(orpc.wakatime.stats.queryOptions(options))
  const github = useQuery(orpc.github.stats.queryOptions(options))

  return { totals, coding, github }
}

type Stats = ReturnType<typeof useDashboardStats>

type Group = {
  id: string
  name: string
  stats: Stat[]
  query: Stats[keyof Stats]
}

export function DashboardStats(props: Stats & { pending?: boolean }) {
  const groups: Group[] = [
    {
      id: 'blog',
      name: m.dashboard_blog(),
      stats: [
        { title: m.dashboard_stat_blog_total_views(), icon: BookOpenIcon, url: '/blog', field: 'views' },
        { title: m.dashboard_stat_blog_total_likes(), icon: HeartIcon, url: '/blog', field: 'likes' },
      ],
      query: props.totals,
    },
    {
      id: 'coding',
      name: m.dashboard_coding(),
      stats: [
        {
          title: m.dashboard_stat_coding_hours(),
          icon: ClockIcon,
          url: 'https://wakatime.com/@nelsonlaidev',
          field: 'hours',
          suffix: m.dashboard_hours(),
        },
      ],
      query: props.coding,
    },
    {
      id: 'github',
      name: 'GitHub',
      stats: [
        {
          title: m.dashboard_stat_github_stars(),
          icon: SiGithub,
          url: `${SITE.socials.github}?tab=repositories`,
          field: 'stars',
        },
        {
          title: m.dashboard_stat_github_followers(),
          icon: ChartColumnIcon,
          url: `${SITE.socials.github}?tab=followers`,
          field: 'followers',
        },
      ],
      query: props.github,
    },
  ]

  return (
    <div
      className='mt-[3.7rem] mb-[3.3rem] grid grid-cols-5 max-[741px]:my-11 max-[741px]:grid-cols-2 max-[741px]:gap-x-[.8rem] max-[741px]:gap-y-[1.65rem]'
      aria-label={m.dashboard_detail()}
    >
      {groups.map(({ id, name, stats, query }) => {
        const values = props.pending ? undefined : query.data
        const failed = !props.pending && query.isError && values === undefined

        return (
          <section key={id} aria-label={name} className='contents'>
            <p aria-live='polite' aria-atomic='true' className='sr-only'>
              {failed && `${name} — ${m.dashboard_unavailable()}`}
            </p>
            <StatCards stats={stats} values={values ?? undefined} disconnected={values === null} isError={failed} />
            {failed && (
              <Button
                className='row-start-4 min-[741px]:row-start-2'
                variant='outline'
                disabled={query.isFetching}
                onClick={() => {
                  void query.refetch()
                }}
              >
                {m.common_retry()}
              </Button>
            )}
          </section>
        )
      })}
    </div>
  )
}

type StatCardsProps = {
  stats: Stat[]
  values?: Partial<Record<Stat['field'], number>>
  isError?: boolean
  disconnected?: boolean
}

export function StatCards(props: StatCardsProps) {
  const { stats, values, disconnected = false, isError = false } = props
  const unavailable =
    !values && !isError && !disconnected ? (
      <>
        <LoadingStatus />
        <span data-metric-loading='' className='my-[.15em] block h-[.87em] w-[3.1em] max-w-[90%]' />
      </>
    ) : (
      <span className='text-lg tracking-normal text-muted-foreground'>
        {disconnected ? m.common_not_connected() : m.dashboard_unavailable()}
      </span>
    )

  return (
    <dl aria-busy={!values && !isError && !disconnected} className='contents'>
      {stats.map(({ title, field, suffix, icon: Icon, url }) => {
        const value = values?.[field]
        const label = (
          <>
            <Icon className='h-[1.2rem] w-[1.04rem] shrink-0' aria-hidden='true' />
            {title}
          </>
        )
        const link =
          'after:absolute after:inset-0 flex items-center gap-2 text-[.96rem]/[1.3] text-copy hover:underline hover:underline-offset-4 max-[1021px]:gap-[.35rem] max-[1021px]:text-[.86rem] max-[741px]:text-body'

        return (
          <div
            key={field}
            className={cn(
              'group relative flex min-h-[4.7rem] min-w-0 flex-col gap-2 border-l pr-2 pl-[clamp(.8rem,2.15vw,2rem)] max-[1021px]:pl-4 max-[741px]:min-h-16 max-[741px]:gap-[.35rem] max-[741px]:border-none max-[741px]:px-0',
              field === 'views' && 'border-0 pl-0 max-[1021px]:pl-0',
              field === 'hours' && 'max-[741px]:col-span-2 max-[741px]:row-start-3',
            )}
          >
            <dt className='w-fit max-w-full'>
              {url === '/blog' ? (
                <Link className={link} to='/blog'>
                  {label}
                </Link>
              ) : (
                <ExternalLink className={link} href={url}>
                  {label}
                </ExternalLink>
              )}
            </dt>
            <dd className='text-[clamp(1.55rem,2.6vw,2.35rem)] leading-[1.18] font-[555] tracking-[-.048em] wrap-anywhere tabular-nums max-[741px]:text-[1.9rem]'>
              {value !== undefined && Number.isFinite(value) ? (
                <span data-metric-ready=''>
                  <span>{value.toLocaleString(getLocale())}</span>
                  {suffix && <span className='ml-2'>{suffix}</span>}
                </span>
              ) : (
                unavailable
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
