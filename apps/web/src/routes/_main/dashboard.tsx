import { ExternalLink } from '@detent/ui/components/external-link'
import { css, cx } from '@detent/ui/css'
import { SiGithub, SiSpotify } from '@icons-pack/react-simple-icons'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, notFound, useHydrated } from '@tanstack/react-router'
import { CodeXmlIcon, GlobeIcon, MusicIcon } from 'lucide-react'
import { useState } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { deviceTitle, infoHeading, infoIntro, infoPage, infoSection } from '@/features/pages/info-layout'
import { getPage } from '@/features/pages/pages.functions'
import { postIndexOptions } from '@/features/posts/post-index'
import { usePostStats } from '@/features/posts/use-post-stats'
import { getSpotifyStatus } from '@/lib/get-spotify-status'
import { createJsonLdWebPage } from '@/lib/json-ld'
import { orpc } from '@/lib/orpc-client'
import { createSeoHead } from '@/lib/seo'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { dashboardQueryOptions, DashboardStats } from './-components/dashboard/stats'
import { DashboardTerminal } from './-components/dashboard/terminal'

export const Route = createFileRoute('/_main/dashboard')({
  validateSearch: (search): { preview?: string } => ({
    preview: search.preview === 'loading' ? 'loading' : undefined,
  }),
  loaderDeps: ({ search }) => ({ hold: search.preview === 'loading' }),
  loader: async ({ context, deps }) => {
    const locale = getLocale()
    // External services can fail independently. Keep their pending promises out of the SSR stream.
    if (!deps.hold) {
      void Promise.allSettled([context.queryClient.query(orpc.posts.totals.queryOptions(dashboardQueryOptions))])
    }

    const [page, posts] = await Promise.all([
      getPage({ data: { slug: 'dashboard', locale } }),
      context.queryClient.query(postIndexOptions(locale)),
    ])
    if (!page) throw notFound()

    return { page, locale, posts }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { page, locale } = loaderData
    const pathname = '/dashboard'

    return createSeoHead({
      title: page.title,
      description: page.description,
      pathname,
      locale,
      jsonLd: createJsonLdWebPage({
        title: page.title,
        description: page.description,
        pathname,
        locale,
      }),
    })
  },
  component: RouteComponent,
})

const row = css({
  display: 'flex',
  gap: '[.7rem]',
  alignItems: 'center',
  minHeight: '[3.2rem]',
  paddingBlock: '[.68rem]',
  overflowWrap: 'anywhere',
  '&:not(:first-child)': { borderTopWidth: '1px' },
  '@media (hover: hover)': { '&:hover:is(a) > span': { textUnderlineOffset: '4px', textDecorationLine: 'underline' } },
})
const musicRow = cx(row, css({ gap: '[.95rem]', minHeight: '[4.6rem]', paddingBlock: '2' }))
const chartColors = ['#ff5b21', '#f2b548', '#a798ed', '#70a3dc', '#93bfa5']
const heat = {
  NONE: css({ backgroundColor: 'muted' }),
  FIRST_QUARTILE: css({ backgroundColor: '[color-mix(in srgb, var(--orange) 27%, {colors.muted})]' }),
  SECOND_QUARTILE: css({ backgroundColor: '[color-mix(in srgb, var(--orange) 54%, {colors.muted})]' }),
  THIRD_QUARTILE: css({ backgroundColor: 'var(--orange)' }),
  FOURTH_QUARTILE: css({ backgroundColor: 'signal-ink' }),
}

function SpotifyArtwork(props: { src: string | null }) {
  const { src } = props
  const [failed, setFailed] = useState<string>()

  if (!src || failed === src) {
    return (
      <span
        className={css({
          display: 'grid',
          flexShrink: '0',
          borderRadius: '[5px]',
          boxSize: '12',
          color: 'muted-foreground',
          backgroundColor: 'muted',
          placeItems: 'center',
        })}
      >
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
      className={css({
        flexShrink: '0',
        objectFit: 'contain',
        objectPosition: 'center',
        borderRadius: '[5px]',
        boxSize: '12',
        backgroundColor: 'muted',
      })}
      referrerPolicy='no-referrer'
      onError={() => {
        setFailed(src)
      }}
    />
  )
}

function Ranking(props: { pending: boolean; artwork?: boolean; empty?: string; children: React.ReactElement | false }) {
  if (!props.pending) {
    return (
      props.children || <p className={css({ color: 'muted-foreground' })}>{props.empty ?? m.dashboard_unavailable()}</p>
    )
  }

  return (
    <div aria-busy='true'>
      <LoadingStatus />
      {[0, 1, 2, 3].map((index) => (
        <div key={index} className={props.artwork ? musicRow : row} aria-hidden='true'>
          {props.artwork ? (
            <>
              <span data-metric-loading='' className={css({ flexShrink: '0', boxSize: '12' })} />
              <span data-metric-loading='' className={css({ width: '[48%]', height: '[1.55rem]' })} />
            </>
          ) : (
            <>
              <span
                data-metric-loading=''
                className={
                  index % 2 ? css({ width: '[52%]', height: '[.92em]' }) : css({ width: '[36%]', height: '[.92em]' })
                }
              />
              <span data-metric-loading='' className={css({ width: '12', height: '[.95em]', marginLeft: 'auto' })} />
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
        <div
          data-metric-loading=''
          className={css({ width: 'full', height: '[.63rem]', marginBottom: '[.86rem]', marginTop: '6' })}
          aria-hidden='true'
        />
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className={row} aria-hidden='true'>
            <span data-metric-loading='' className={css({ flexShrink: '0', boxSize: '[.56rem]' })} />
            <span
              data-metric-loading=''
              className={
                index % 2 ? css({ width: '[42%]', height: '[.92em]' }) : css({ width: '[30%]', height: '[.92em]' })
              }
            />
            <span data-metric-loading='' className={css({ width: '10', height: '[.95em]', marginLeft: 'auto' })} />
          </div>
        ))}
      </div>
    )
  }
  if (props.disconnected) return <p className={css({ color: 'muted-foreground' })}>{m.common_not_connected()}</p>
  const { entries, counts } = props
  const sum = entries?.reduce((total, item) => total + item.value, 0)

  if (!entries?.length || !sum) return <p className={css({ color: 'muted-foreground' })}>{m.dashboard_unavailable()}</p>

  const occurrences = new Map<string, number>()
  const segments = entries.map((entry) => {
    const occurrence = occurrences.get(entry.name) ?? 0
    occurrences.set(entry.name, occurrence + 1)

    return { ...entry, key: `${entry.name}-${occurrence}` }
  })

  return (
    <>
      <div
        className={css({ display: 'flex', gap: '0.75', height: '[.63rem]', marginBottom: '[.86rem]', marginTop: '6' })}
      >
        {segments.map((item, index) => (
          <i
            key={item.key}
            className={css({ borderRadius: 'xs' })}
            style={{
              width: `${counts ? (item.value / sum) * 100 : item.value}%`,
              background: chartColors[index % chartColors.length],
            }}
          />
        ))}
      </div>
      <ul>
        {segments.map((item, index) => (
          <li className={row} key={item.key}>
            <i
              className={css({ flexShrink: '0', borderRadius: 'xs', boxSize: '[.56rem]' })}
              style={{ background: chartColors[index % chartColors.length] }}
            />
            {item.name || '—'}
            <b>{counts ? item.value.toLocaleString(getLocale()) : `${Math.round(item.value)}%`}</b>
          </li>
        ))}
      </ul>
    </>
  )
}

function RouteComponent() {
  const { locale, posts } = Route.useLoaderData()
  const hydrated = useHydrated()
  const hold = Route.useSearch().preview === 'loading'
  const navigate = Route.useNavigate()
  const options = { ...dashboardQueryOptions, enabled: !hold }

  const github = useQuery(orpc.github.stats.queryOptions(options))
  const coding = useQuery(orpc.wakatime.stats.queryOptions(options))
  const totals = useQuery(orpc.posts.totals.queryOptions(options))
  const traffic = useQuery(orpc.umami.traffic.queryOptions(options))
  const contributions = useQuery(orpc.github.contributions.queryOptions(options))
  const activity = useQuery(orpc.wakatime.history.queryOptions(options))
  const tracks = useQuery(orpc.spotify.topTracks.queryOptions(options))
  const artists = useQuery(orpc.spotify.topArtists.queryOptions(options))
  const stats = usePostStats(hold ? [] : posts.map((post) => post.slug))

  const popular = posts
    .map((post) => ({ ...post, views: stats.data?.get(post.slug)?.views ?? 0 }))
    .toSorted((a, b) => b.views - a.views)
    .slice(0, 4)

  function retryFailed(queries: Array<{ isError: boolean; isFetching: boolean; refetch: () => Promise<unknown> }>) {
    const failed = queries.filter((query) => query.isError)
    if (!hydrated || hold || failed.length === 0) return null
    return (
      <button
        className={css({
          minHeight: '11',
          marginTop: '3',
          color: 'copy',
          fontSize: 'sm',
          lineHeight: 'sm',
          _hover: { textDecorationLine: 'underline' },
        })}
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
  const heading = cx(
    infoHeading,
    css({
      display: 'flex',
      gap: '[.78rem]',
      alignItems: 'center',
      '& a': { textUnderlineOffset: '4px' },
      '& a:hover': { textDecorationLine: 'underline' },
      '& svg': { strokeWidth: '1.8', boxSize: '[1.84rem]' },
      '@media (width < 741px)': { '& svg': { boxSize: '[1.55rem]' } },
    }),
  )

  return (
    <div
      data-dashboard=''
      className={cx(infoPage, css({ paddingBottom: '20', '@media (width < 741px)': { paddingBottom: '7' } }))}
    >
      <div
        className={css({
          display: 'flex',
          position: 'relative',
          gap: '4',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginBottom: 'var(--page-gap)',
          '@media (width < 1021px)': { marginBottom: '[1.8rem]' },
          '@media (width < 741px)': { display: 'block', marginBottom: '[1.15rem]' },
        })}
      >
        <div>
          <h1
            className={css(deviceTitle, {
              '@media (width < 741px)': {
                fontSize: '[clamp(2.55rem, 11.85vw, 4.5rem)]',
                '&:is(:lang(es), :lang(pt))': { fontSize: '[min(10vw, 4rem)]' },
              },
            })}
          >
            {m.nav_dashboard()}
          </h1>
          <p
            className={cx(
              infoIntro,
              css({ maxWidth: '[none]', '@media (width < 741px)': { marginTop: '[.72rem]', fontSize: '[1.02rem]' } }),
            )}
          >
            {m.dashboard_intro()}
          </p>
        </div>
        {hold && (
          <button
            type='button'
            className={css({ minHeight: '11', fontSize: 'sm', lineHeight: 'sm', textDecorationLine: 'underline' })}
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
        series={[
          ...[traffic, activity].map((source) => (pending || source.isPending ? undefined : (source.data?.days ?? []))),
          pending || contributions.isPending
            ? undefined
            : (contributions.data?.weeks.flatMap((week) =>
                week.contributionDays.map((day) => ({ date: day.date, value: day.contributionCount })),
              ) ?? []),
          pending ? undefined : [],
        ]}
      />
      <DashboardStats pending={pending} />

      <div
        className={css({
          '& b': {
            marginLeft: 'auto',
            color: 'copy',
            fontFamily: 'mono',
            fontSize: '[.91rem]',
            fontWeight: 'book',
            textAlign: 'right',
          },
          '& h3': { marginBottom: '4', fontSize: '[1.2rem]', fontWeight: 'heading', letterSpacing: 'subheading' },
          '@media (width < 741px)': {
            '& h3': { fontSize: '[1.1rem]' },
            '& section': { paddingBlock: '[2.3rem]' },
            '& section > div:last-child': {
              gap: '8',
              gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
              marginTop: '[1.7rem]',
            },
          },
          '& section': { paddingBottom: '[3.6rem]', paddingTop: '[3.1rem]' },
          '& section > div:last-child': {
            display: 'grid',
            gap: '[8%]',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            marginTop: '[2.2rem]',
          },
          '@media (width < 1021px)': { '& section > div:last-child': { gap: '[5%]' } },
        })}
      >
        <section className={infoSection}>
          <h2 className={heading}>
            <GlobeIcon />
            <Link to='/blog'>{m.dashboard_web()}</Link>
          </h2>
          {retryFailed([stats, traffic, totals])}
          <div>
            <div>
              <h3>{m.dashboard_popular()}</h3>
              <Ranking
                pending={pending || (stats.isPending && posts.length > 0)}
                empty={posts.length > 0 ? undefined : m.blog_empty()}
              >
                {Boolean(stats.data && popular.length > 0) && (
                  <div>
                    {popular.map((post) => (
                      <Link key={post.slug} to='/blog/$slug' params={{ slug: post.slug }} className={row}>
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
                <p className={css({ color: 'copy', fontSize: '[.95rem]' })}>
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
          {retryFailed([coding, activity])}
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
          {retryFailed([github, contributions])}
          <div>
            <div>
              <h3>{m.dashboard_activity_year()}</h3>
              <Ranking pending={pending || contributions.isPending}>
                {Boolean(contributions.data?.weeks.length) && (
                  <>
                    <div
                      className={css({
                        display: 'grid',
                        gap: '0.75',
                        gridAutoColumns: 'fr',
                        gridAutoFlow: 'column',
                        marginBottom: '[.8rem]',
                        marginTop: '[1.6rem]',
                        '@media (width < 1021px)': { gap: '0.5' },
                        '@media (width < 741px)': { gap: '[1.5px]' },
                      })}
                    >
                      {contributions.data?.weeks.map((week) => (
                        <div
                          key={week.firstDay}
                          className={css({
                            display: 'grid',
                            gridTemplateRows: 'repeat(7, minmax(0, 1fr))',
                            rowGap: 'inherit',
                          })}
                        >
                          {week.contributionDays.map((day) => (
                            <span
                              key={day.date}
                              style={{ gridRow: day.weekday + 1 }}
                              title={`${contributionDate.format(new Date(day.date))} · ${day.contributionCount.toLocaleString(locale)}`}
                              className={cx(
                                css({ aspectRatio: 'square', borderRadius: '[1.8px]' }),
                                heat[day.contributionLevel],
                              )}
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                    <div
                      className={css({
                        display: 'flex',
                        gap: '[.29rem]',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        color: 'muted-foreground',
                        fontSize: '[.82rem]',
                      })}
                    >
                      {m.dashboard_less()}
                      {Object.values(heat).map((color) => (
                        <span
                          key={color}
                          className={cx(css({ borderRadius: '[1.8px]', boxSize: '[.66rem]' }), color)}
                        />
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
                      <ExternalLink key={repo.url} href={repo.url} className={row}>
                        <SiGithub aria-hidden='true' className={css({ flexShrink: '0', boxSize: '[1.2rem]' })} />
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
          <h2 className={heading}>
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
                      <ExternalLink key={track.songUrl} href={track.songUrl} className={musicRow}>
                        <SpotifyArtwork src={track.imageUrl} />
                        <span data-metric-ready='' className={css({ minWidth: '0', overflowWrap: 'anywhere' })}>
                          <strong className={css({ display: 'block', fontWeight: '[540]' })}>{track.title}</strong>
                          <small className={css({ display: 'block', color: 'muted-foreground', fontSize: '[.93rem]' })}>
                            {track.artist}
                          </small>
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
                      <ExternalLink key={artist.url} href={artist.url} className={musicRow}>
                        <SpotifyArtwork src={artist.imageUrl} />
                        <span data-metric-ready='' className={css({ minWidth: '0' })}>
                          {artist.name}
                        </span>
                        <b data-metric-ready='' className={css({ flexShrink: '0' })}>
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
