import { SiGithub, SiSpotify } from '@icons-pack/react-simple-icons'
import { DashboardTerminal } from '@nelsonlaidev/devices/nl04'
import { cn } from '@nelsonlaidev/ui/cn'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { createRange } from '@nelsonlaidev/utils'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, notFound, useHydrated } from '@tanstack/react-router'
import { CodeXmlIcon, GlobeIcon, MusicIcon } from 'lucide-react'
import { useState } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { deviceTitle, infoHeading, infoIntro, infoPage, infoSection } from '@/features/pages/info-layout'
import { getPage } from '@/features/pages/pages.functions'
import { getSpotifyStatus } from '@/lib/get-spotify-status'
import { createJsonLdWebPage } from '@/lib/json-ld'
import { orpc } from '@/lib/orpc-client'
import { createSeoHead } from '@/lib/seo'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { dashboardQueryOptions, DashboardStats } from './-components/dashboard/stats'

export const Route = createFileRoute('/_main/dashboard')({
  validateSearch: (search): { preview?: string } => ({
    preview: search.preview === 'loading' ? 'loading' : undefined,
  }),
  loaderDeps: ({ search }) => ({ hold: search.preview === 'loading' }),
  loader: async ({ context, deps }) => {
    const locale = getLocale()
    // External services can fail independently. Keep their pending promises out of the SSR stream.
    if (!deps.hold) {
      void Promise.allSettled([
        context.queryClient.query(orpc.posts.totals.queryOptions(dashboardQueryOptions)),
        context.queryClient.query(orpc.posts.popular.queryOptions({ ...dashboardQueryOptions, input: { locale } })),
      ])
    }

    const page = await getPage({ data: { slug: 'dashboard', locale } })
    if (!page) throw notFound()

    return { page, locale }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { page, locale } = loaderData
    const pathname = '/dashboard'

    const metadata = {
      title: page.title,
      description: page.description,
      pathname,
      locale,
    } as const
    return createSeoHead({ ...metadata, jsonLd: createJsonLdWebPage })
  },
  component: RouteComponent,
})

const chartColors = ['#ff5b21', '#f2b548', '#a798ed', '#70a3dc', '#93bfa5']
const heat = {
  NONE: 'bg-muted',
  FIRST_QUARTILE: 'bg-[color-mix(in_srgb,var(--orange)_27%,var(--muted))]',
  SECOND_QUARTILE: 'bg-[color-mix(in_srgb,var(--orange)_54%,var(--muted))]',
  THIRD_QUARTILE: 'bg-orange',
  FOURTH_QUARTILE: 'bg-signal-ink',
}

function SpotifyArtwork(props: { src: string | null }) {
  const { src } = props
  const [failed, setFailed] = useState<string>()

  if (!src || failed === src) {
    return (
      <span className='grid size-12 shrink-0 place-items-center rounded-[5px] bg-muted text-muted-foreground'>
        <MusicIcon aria-hidden='true' />
      </span>
    )
  }

  return (
    <img
      src={src}
      loading='lazy'
      width={48}
      height={48}
      alt=''
      className='size-12 shrink-0 rounded-[5px] bg-muted object-contain object-center'
      referrerPolicy='no-referrer'
      onError={() => {
        setFailed(src)
      }}
    />
  )
}

function Ranking(props: { pending: boolean; artwork?: boolean; empty?: string; children: React.ReactElement | false }) {
  if (!props.pending) {
    return props.children || <p className='text-muted-foreground'>{props.empty ?? m.dashboard_unavailable()}</p>
  }

  return (
    <div aria-busy='true'>
      <LoadingStatus />
      {createRange(4).map((index) => (
        <div
          key={index}
          className={cn(
            'flex items-center wrap-anywhere not-first:border-t hover:[&:is(a)>span]:underline hover:[&:is(a)>span]:underline-offset-4',
            props.artwork ? 'min-h-[4.6rem] gap-[.95rem] py-2' : 'min-h-[3.2rem] gap-[.7rem] py-[.68rem]',
          )}
          aria-hidden='true'
        >
          {props.artwork ? (
            <>
              <span data-metric-loading='' className='size-12 shrink-0' />
              <span data-metric-loading='' className='h-[1.55rem] w-[48%]' />
            </>
          ) : (
            <>
              <span data-metric-loading='' className={index % 2 ? 'h-[.92em] w-[52%]' : 'h-[.92em] w-[36%]'} />
              <span data-metric-loading='' className='ml-auto h-[.95em] w-12' />
            </>
          )}
        </div>
      ))}
    </div>
  )
}

function Distribution(props: {
  pending: boolean
  disconnected: boolean
  entries: Array<{ name: string; value: number }> | undefined
  counts?: boolean
}) {
  if (props.pending) {
    return (
      <div aria-busy='true'>
        <LoadingStatus />
        <div data-metric-loading='' className='mt-6 mb-[.86rem] h-[.63rem] w-full' aria-hidden='true' />
        {createRange(4).map((index) => (
          <div
            key={index}
            className='flex min-h-[3.2rem] items-center gap-[.7rem] py-[.68rem] wrap-anywhere not-first:border-t hover:[&:is(a)>span]:underline hover:[&:is(a)>span]:underline-offset-4'
            aria-hidden='true'
          >
            <span data-metric-loading='' className='size-[.56rem] shrink-0' />
            <span data-metric-loading='' className={index % 2 ? 'h-[.92em] w-[42%]' : 'h-[.92em] w-[30%]'} />
            <span data-metric-loading='' className='ml-auto h-[.95em] w-10' />
          </div>
        ))}
      </div>
    )
  }
  if (props.disconnected) return <p className='text-muted-foreground'>{m.common_not_connected()}</p>
  const { entries, counts } = props
  const sum = entries?.reduce((total, item) => total + item.value, 0)

  if (!entries?.length || !sum) return <p className='text-muted-foreground'>{m.dashboard_unavailable()}</p>

  const occurrences = new Map<string, number>()
  const segments = entries.map((entry, index) => {
    const occurrence = occurrences.get(entry.name) ?? 0
    occurrences.set(entry.name, occurrence + 1)

    return {
      ...entry,
      key: `${entry.name}-${occurrence}`,
      color: chartColors[index % chartColors.length],
      percentage: counts ? (entry.value / sum) * 100 : entry.value,
    }
  })

  return (
    <>
      <div className='mt-6 mb-[.86rem] flex h-[.63rem] gap-0.75'>
        {segments.map((item) => (
          <i
            key={item.key}
            className='rounded-xs'
            style={{
              width: `${item.percentage}%`,
              background: item.color,
            }}
          />
        ))}
      </div>
      <ul>
        {segments.map((item) => (
          <li
            className='flex min-h-[3.2rem] items-center gap-[.7rem] py-[.68rem] wrap-anywhere not-first:border-t hover:[&:is(a)>span]:underline hover:[&:is(a)>span]:underline-offset-4'
            key={item.key}
          >
            <i className='size-[.56rem] shrink-0 rounded-xs' style={{ background: item.color }} />
            {item.name || '—'}
            <b>{counts ? item.value.toLocaleString(getLocale()) : `${Math.round(item.value)}%`}</b>
          </li>
        ))}
      </ul>
    </>
  )
}

function RouteComponent() {
  const { locale } = Route.useLoaderData()
  const hydrated = useHydrated()
  const hold = Route.useSearch().preview === 'loading'
  const navigate = Route.useNavigate()
  const options = { ...dashboardQueryOptions, enabled: !hold }

  // The stats cards own loading and retry. The repository list only observes their GitHub result.
  const github = useQuery(orpc.github.stats.queryOptions({ ...dashboardQueryOptions, enabled: false }))
  const popular = useQuery(orpc.posts.popular.queryOptions({ ...options, input: { locale } }))
  const traffic = useQuery(orpc.umami.traffic.queryOptions(options))
  const contributions = useQuery(orpc.github.contributions.queryOptions(options))
  const activity = useQuery(orpc.wakatime.history.queryOptions(options))
  const tracks = useQuery(orpc.spotify.topTracks.queryOptions(options))
  const artists = useQuery(orpc.spotify.topArtists.queryOptions(options))

  function retryFailed(queries: Array<{ isError: boolean; isFetching: boolean; refetch: () => Promise<unknown> }>) {
    const failed = queries.filter((query) => query.isError)
    if (!hydrated || hold || failed.length === 0) return null
    return (
      <button
        className='mt-3 min-h-11 text-sm text-copy hover:underline'
        type='button'
        disabled={failed.some((query) => query.isFetching)}
        onClick={() => {
          for (const query of failed) void query.refetch()
        }}
      >
        {m.dashboard_some_unavailable()} · {m.common_retry()}
      </button>
    )
  }

  const contributionDate = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'Asia/Hong_Kong' })
  const month = m.dashboard_time_span({ days: 30 })
  const pending = !hydrated || hold
  const terminalSeries = {
    traffic: pending || traffic.isPending ? undefined : (traffic.data?.days ?? []),
    coding: pending || activity.isPending ? undefined : (activity.data?.days ?? []),
    github:
      pending || contributions.isPending
        ? undefined
        : (contributions.data?.weeks.flatMap((week) =>
            week.contributionDays.map((day) => ({ date: day.date, value: day.contributionCount })),
          ) ?? []),
  }

  const heading = cn(
    infoHeading,
    'flex items-center gap-[.78rem] [&_a]:underline-offset-4 [&_a:hover]:underline [&_svg]:size-[1.84rem] [&_svg]:stroke-[1.8] max-[741px]:[&_svg]:size-[1.55rem]',
  )

  return (
    <div data-dashboard='' className={cn(infoPage, 'pb-20 max-[741px]:pb-7')}>
      <div className='relative mb-(--page-gap) flex items-end justify-between gap-4 max-[1021px]:mb-[1.8rem] max-[741px]:mb-[1.15rem] max-[741px]:block'>
        <div>
          <h1
            className={cn(
              deviceTitle,
              'max-[741px]:text-[clamp(2.55rem,11.85vw,4.5rem)] max-[741px]:[:lang(es),:lang(pt)]:text-[min(10vw,4rem)]',
            )}
          >
            {m.nav_dashboard()}
          </h1>
          <p className={cn(infoIntro, 'max-w-none max-[741px]:mt-[.72rem] max-[741px]:text-[1.02rem]')}>
            {m.dashboard_intro()}
          </p>
        </div>
        {hold && (
          <button
            type='button'
            className='min-h-11 text-sm underline'
            onClick={() => {
              void navigate({
                search: (previous) => ({ ...previous, preview: undefined }),
                replace: true,
                resetScroll: false,
              })
            }}
          >
            {m.dashboard_show_data()}
          </button>
        )}
      </div>

      <DashboardTerminal
        labels={{
          loading: m.common_loading(),
          music: m.common_music(),
          code: m.dashboard_code(),
          codeTime: m.dashboard_code_time(),
          comparison: m.dashboard_comparison,
          contributions: m.dashboard_contributions(),
          dialHelp: m.dashboard_dial_help(),
          graph: m.dashboard_graph(),
          noSignal: m.dashboard_no_signal(),
          pageViews: m.dashboard_page_views(),
          timeSpan: m.dashboard_time_span,
          unavailable: m.dashboard_unavailable(),
          web: m.dashboard_web(),
        }}
        locale={getLocale()}
        series={terminalSeries}
      />
      <DashboardStats pending={pending} />

      <div
        className={cn(
          '[&_b]:ml-auto [&_b]:text-right [&_b]:font-mono [&_b]:text-[.91rem] [&_b]:font-book [&_b]:text-copy',
          '[&_h3]:mb-4 [&_h3]:text-[1.2rem] [&_h3]:font-heading [&_h3]:tracking-subheading max-[741px]:[&_h3]:text-[1.1rem]',
          '[&_section]:pt-[3.1rem] [&_section]:pb-[3.6rem] max-[741px]:[&_section]:py-[2.3rem]',
          '[&_section>div:last-child]:mt-[2.2rem] [&_section>div:last-child]:grid [&_section>div:last-child]:grid-cols-2 [&_section>div:last-child]:gap-[8%]',
          'max-[1021px]:[&_section>div:last-child]:gap-[5%] max-[741px]:[&_section>div:last-child]:mt-[1.7rem] max-[741px]:[&_section>div:last-child]:grid-cols-1 max-[741px]:[&_section>div:last-child]:gap-8',
        )}
      >
        <section className={infoSection}>
          <h2 className={heading}>
            <GlobeIcon />
            <Link to='/blog'>{m.dashboard_web()}</Link>
          </h2>
          {retryFailed([popular, traffic])}
          <div>
            <div>
              <h3>{m.dashboard_popular()}</h3>
              <Ranking
                pending={pending || popular.isPending}
                empty={popular.data?.length === 0 ? m.blog_empty() : undefined}
              >
                {Boolean(popular.data?.length) && (
                  <div>
                    {popular.data?.map((post) => (
                      <Link
                        key={post.slug}
                        to='/blog/$slug'
                        params={{ slug: post.slug }}
                        className='flex min-h-[3.2rem] items-center gap-[.7rem] py-[.68rem] wrap-anywhere not-first:border-t hover:[&:is(a)>span]:underline hover:[&:is(a)>span]:underline-offset-4'
                      >
                        <span data-metric-ready=''>{post.title}</span>
                        <b data-metric-ready=''>{post.views.toLocaleString(locale)}</b>
                      </Link>
                    ))}
                  </div>
                )}
              </Ranking>
            </div>
            <div>
              <h3>{m.dashboard_traffic()}</h3>
              {!pending && traffic.data && (
                <p className='text-body text-copy'>
                  {traffic.data.visitors.toLocaleString(locale)} {m.dashboard_visitors()} · {month}
                </p>
              )}
              <Distribution
                pending={pending || traffic.isPending}
                disconnected={traffic.data === null}
                entries={traffic.data?.referrers}
                counts
              />
            </div>
          </div>
        </section>
        <section className={infoSection}>
          <h2 className={heading}>
            <CodeXmlIcon />
            <ExternalLink href='https://wakatime.com/@nelsonlaidev'>{m.dashboard_code()}</ExternalLink>
          </h2>
          {retryFailed([activity])}
          <div>
            <div>
              <h3>
                {m.dashboard_languages()} · {month}
              </h3>
              <Distribution
                pending={pending || activity.isPending}
                disconnected={activity.data === null}
                entries={activity.data?.languages}
              />
            </div>
            <div>
              <h3>
                {m.dashboard_editors()} · {month}
              </h3>
              <Distribution
                pending={pending || activity.isPending}
                disconnected={activity.data === null}
                entries={activity.data?.editors}
              />
            </div>
          </div>
        </section>
        <section className={infoSection}>
          <h2 className={heading}>
            <SiGithub aria-hidden='true' />
            <ExternalLink href={SITE.socials.github}>GitHub</ExternalLink>
          </h2>
          {retryFailed([contributions])}
          <div>
            <div>
              <h3>{m.dashboard_activity_year()}</h3>
              <Ranking pending={pending || contributions.isPending}>
                {Boolean(contributions.data?.weeks.length) && (
                  <>
                    <div className='mt-[1.6rem] mb-[.8rem] grid auto-cols-fr grid-flow-col gap-0.75 max-[1021px]:gap-0.5 max-[741px]:gap-[1.5px]'>
                      {contributions.data?.weeks.map((week) => (
                        <div key={week.firstDay} className='grid grid-rows-7 gap-y-[inherit]'>
                          {week.contributionDays.map((day) => (
                            <span
                              key={day.date}
                              style={{ gridRow: day.weekday + 1 }}
                              title={`${contributionDate.format(new Date(day.date))} · ${day.contributionCount.toLocaleString(locale)}`}
                              className={cn('aspect-square rounded-[1.8px]', heat[day.contributionLevel])}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className='flex items-center justify-end gap-[.29rem] text-[.82rem] text-muted-foreground'>
                      {m.dashboard_less()}
                      {Object.values(heat).map((color) => (
                        <span key={color} className={cn('size-[.66rem] rounded-[1.8px]', color)} />
                      ))}
                      {m.dashboard_more_heat()}
                    </div>
                  </>
                )}
              </Ranking>
            </div>
            <div>
              <h3>{m.dashboard_recent_repos()}</h3>
              <Ranking pending={pending || github.isPending}>
                {Boolean(github.data?.repositories.length) && (
                  <div>
                    {github.data?.repositories.map((repo) => (
                      <ExternalLink
                        key={repo.url}
                        href={repo.url}
                        className='flex min-h-[3.2rem] items-center gap-[.7rem] py-[.68rem] wrap-anywhere not-first:border-t hover:[&:is(a)>span]:underline hover:[&:is(a)>span]:underline-offset-4'
                      >
                        <SiGithub aria-hidden='true' className='size-[1.2rem] shrink-0' />
                        <span data-metric-ready=''>{repo.name}</span>
                        <b data-metric-ready=''>{repo.stars.toLocaleString(locale)}</b>
                      </ExternalLink>
                    ))}
                  </div>
                )}
              </Ranking>
            </div>
          </div>
        </section>
        <section className={infoSection}>
          <h2 id='music' tabIndex={-1} className={heading}>
            <SiSpotify aria-hidden='true' />
            {m.common_music()}
          </h2>
          {retryFailed([tracks, artists])}
          <div>
            <div>
              <h3>
                {m.dashboard_tracks()} · {m.common_period()}
              </h3>
              <Ranking
                pending={pending || tracks.isPending}
                empty={getSpotifyStatus(tracks, m.spotify_no_rankings())}
                artwork
              >
                {Boolean(tracks.data?.length) && (
                  <div>
                    {tracks.data?.map((track) => (
                      <ExternalLink
                        key={track.songUrl}
                        href={track.songUrl}
                        className='flex min-h-[4.6rem] items-center gap-[.95rem] py-2 wrap-anywhere not-first:border-t hover:[&:is(a)>span]:underline hover:[&:is(a)>span]:underline-offset-4'
                      >
                        <SpotifyArtwork src={track.imageUrl} />
                        <span data-metric-ready='' className='min-w-0 wrap-anywhere'>
                          <strong className='block font-[540]'>{track.title}</strong>
                          <small className='block text-[.93rem] text-muted-foreground'>{track.artist}</small>
                        </span>
                      </ExternalLink>
                    ))}
                  </div>
                )}
              </Ranking>
            </div>
            <div>
              <h3>
                {m.dashboard_artists()} · {m.common_period()}
              </h3>
              <Ranking
                pending={pending || artists.isPending}
                empty={getSpotifyStatus(artists, m.spotify_no_rankings())}
                artwork
              >
                {Boolean(artists.data?.length) && (
                  <div>
                    {artists.data?.map((artist, index) => (
                      <ExternalLink
                        key={artist.url}
                        href={artist.url}
                        className='flex min-h-[4.6rem] items-center gap-[.95rem] py-2 wrap-anywhere not-first:border-t hover:[&:is(a)>span]:underline hover:[&:is(a)>span]:underline-offset-4'
                      >
                        <SpotifyArtwork src={artist.imageUrl} />
                        <span data-metric-ready='' className='min-w-0'>
                          {artist.name}
                        </span>
                        <b data-metric-ready='' className='shrink-0'>
                          {String(index + 1).padStart(2, '0')}
                        </b>
                      </ExternalLink>
                    ))}
                  </div>
                )}
              </Ranking>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
