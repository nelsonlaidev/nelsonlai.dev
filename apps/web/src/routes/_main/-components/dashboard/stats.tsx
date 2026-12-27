import { SiGithub } from '@icons-pack/react-simple-icons'
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { QueryErrorResetBoundary, useSuspenseQuery } from '@tanstack/react-query'
import { CatchBoundary, Link } from '@tanstack/react-router'
import { BookOpenIcon, ChartColumnIcon, ClockIcon, HeartIcon } from 'lucide-react'
import { Suspense, useState } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { orpc } from '@/lib/orpc-client'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { Counter } from './counter'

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

type Group = {
  id: string
  name: string
  stats: Stat[]
  source: React.ComponentType<StatSourceProps>
}

export function DashboardStats(props: { pending?: boolean }) {
  const groups: Group[] = [
    {
      id: 'blog',
      name: m.dashboard_blog(),
      stats: [
        { title: m.dashboard_stat_blog_total_views(), icon: BookOpenIcon, url: '/blog', field: 'views' },
        { title: m.dashboard_stat_blog_total_likes(), icon: HeartIcon, url: '/blog', field: 'likes' },
      ],
      source: PostStats,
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
      source: WakatimeStats,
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
      source: GithubStats,
    },
  ]

  return (
    <div
      className='mt-[3.7rem] mb-[3.3rem] grid grid-cols-5 max-[741px]:my-11 max-[741px]:grid-cols-2 max-[741px]:gap-x-[.8rem] max-[741px]:gap-y-[1.65rem]'
      aria-label={m.dashboard_detail()}
    >
      {groups.map((group) => (
        <section key={group.id} aria-label={group.name} className='contents'>
          <StatGroup key={getLocale()} name={group.name} stats={group.stats}>
            {props.pending ? <StatCards stats={group.stats} /> : <group.source stats={group.stats} />}
          </StatGroup>
        </section>
      ))}
    </div>
  )
}

type StatGroupProps = {
  name: string
  stats: Stat[]
  children: React.ReactNode
}

function StatGroup(props: StatGroupProps) {
  const { name, stats, children } = props
  const [failed, setFailed] = useState(false)
  const locale = getLocale()

  return (
    <>
      <p aria-live='polite' aria-atomic='true' className='sr-only'>
        {failed && `${name} — ${m.dashboard_unavailable()}`}
      </p>
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <CatchBoundary
            getResetKey={() => locale}
            onCatch={() => {
              setFailed(true)
            }}
            errorComponent={(errorProps) => (
              <div className='contents'>
                <StatCards stats={stats} isError />
                <Button
                  className='row-start-4 min-[741px]:row-start-2'
                  variant='outline'
                  onClick={() => {
                    setFailed(false)
                    reset()
                    errorProps.reset()
                  }}
                >
                  {m.common_retry()}
                </Button>
              </div>
            )}
          >
            <Suspense fallback={<StatCards stats={stats} />}>{children}</Suspense>
          </CatchBoundary>
        )}
      </QueryErrorResetBoundary>
    </>
  )
}

type StatSourceProps = {
  stats: Stat[]
}

function WakatimeStats(props: StatSourceProps) {
  const { stats } = props
  const { data } = useSuspenseQuery(orpc.wakatime.stats.queryOptions(dashboardQueryOptions))

  return <StatCards stats={stats} values={data ?? undefined} disconnected={data === null} />
}

function GithubStats(props: StatSourceProps) {
  const { stats } = props
  const { data } = useSuspenseQuery(orpc.github.stats.queryOptions(dashboardQueryOptions))

  return <StatCards stats={stats} values={data} />
}

function PostStats(props: StatSourceProps) {
  const { stats } = props
  const { data } = useSuspenseQuery(orpc.posts.totals.queryOptions(dashboardQueryOptions))

  return <StatCards stats={stats} values={data} />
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
                  <Counter value={value} />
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
