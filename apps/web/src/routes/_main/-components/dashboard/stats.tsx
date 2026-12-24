import { Button } from '@detent/ui/components/button'
import { ExternalLink } from '@detent/ui/components/external-link'
import { css, cx } from '@detent/ui/css'
import { SiGithub } from '@icons-pack/react-simple-icons'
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
      className={css({
        display: 'grid',
        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
        marginBottom: '[3.3rem]',
        marginTop: '[3.7rem]',
        '@media (width < 741px)': {
          columnGap: '[.8rem]',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          rowGap: '[1.65rem]',
          marginBlock: '11',
        },
      })}
      aria-label={m.dashboard_detail()}
    >
      {groups.map((group) => (
        <section key={group.id} aria-label={group.name} className={css({ display: 'contents' })}>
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
      <p aria-live='polite' aria-atomic='true' className={css({ srOnly: true })}>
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
              <div className={css({ display: 'contents' })}>
                <StatCards stats={stats} isError />
                <Button
                  className={css({ gridRowStart: '4', '@media (width >= 741px)': { gridRowStart: '2' } })}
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
        <span
          data-metric-loading=''
          className={css({
            display: 'block',
            maxWidth: '[90%]',
            width: '[3.1em]',
            height: '[.87em]',
            marginBlock: '[.15em]',
          })}
        />
      </>
    ) : (
      <span className={css({ color: 'muted-foreground', fontSize: 'lg', letterSpacing: 'normal', lineHeight: 'lg' })}>
        {disconnected ? m.common_not_connected() : m.dashboard_unavailable()}
      </span>
    )

  return (
    <dl aria-busy={!values && !isError && !disconnected} className={css({ display: 'contents' })}>
      {stats.map(({ title, field, suffix, icon: Icon, url }) => {
        const value = values?.[field]
        const label = (
          <>
            <Icon className={css({ flexShrink: '0', width: '[1.04rem]', height: '[1.2rem]' })} aria-hidden='true' />
            {title}
          </>
        )
        const link = css({
          display: 'flex',
          gap: '2',
          alignItems: 'center',
          color: 'copy',
          fontSize: '[.96rem]',
          lineHeight: '[1.3]',
          _after: { inset: '0', position: 'absolute', content: '""' },
          _hover: { textUnderlineOffset: '4px', textDecorationLine: 'underline' },
          '@media (width < 1021px)': { gap: '[.35rem]', fontSize: '[.86rem]' },
          '@media (width < 741px)': { fontSize: '[.95rem]' },
        })

        return (
          <div
            key={field}
            className={cx(
              'group',
              css(
                {
                  display: 'flex',
                  position: 'relative',
                  gap: '2',
                  flexDirection: 'column',
                  minWidth: '0',
                  minHeight: '[4.7rem]',
                  paddingRight: '2',
                  '@media (width < 741px)': { gap: '[.35rem]', minHeight: '16', paddingInline: '0' },
                },
                field !== 'views' && {
                  '@media (width >= 741px)': { borderLeftWidth: '1px' },
                  '@media (741px <= width < 1021px)': { paddingLeft: '4' },
                  '@media (width >= 1021px)': { paddingLeft: '[clamp(.8rem, 2.15vw, 2rem)]' },
                },
                field === 'hours' && { '@media (width < 741px)': { gridColumn: 'span 2 / span 2', gridRowStart: '3' } },
              ),
            )}
          >
            <dt className={css({ maxWidth: 'full', width: 'fit' })}>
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
            <dd
              className={css({
                fontSize: '[clamp(1.55rem, 2.6vw, 2.35rem)]',
                fontVariantNumeric: 'tabular-nums',
                fontWeight: '[555]',
                letterSpacing: '[-.048em]',
                lineHeight: '[1.18]',
                overflowWrap: 'anywhere',
                '@media (width < 741px)': { fontSize: '[1.9rem]' },
              })}
            >
              {value !== undefined && Number.isFinite(value) ? (
                <span data-metric-ready=''>
                  <Counter value={value} />
                  {suffix && <span className={css({ marginLeft: '2' })}>{suffix}</span>}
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
