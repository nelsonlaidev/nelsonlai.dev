import { ExternalLink } from '@detent/ui/components/external-link'
import { css } from '@detent/ui/css'
import { SiSpotify } from '@icons-pack/react-simple-icons'
import { useQuery } from '@tanstack/react-query'

import { orpc } from '@/lib/orpc-client'

export function NowPlaying(props: { nearby: boolean }) {
  const { nearby } = props
  const query = useQuery(
    orpc.spotify.nowPlaying.queryOptions({
      meta: { errorHandledLocally: true },
      enabled: nearby,
      retry: false,
      refetchInterval: 60_000,
    }),
  )

  const track = query.data
  if (!query.isSuccess || !track?.isPlaying || !track.title || !track.artist || !track.songUrl) return null

  return (
    <div
      data-live={nearby ? '' : undefined}
      className={css({
        display: 'flex',
        gap: '1.75',
        alignItems: 'center',
        maxWidth: 'full',
        minHeight: '6',
        marginTop: '[.12rem]',
        color: 'muted-foreground',
        '@media (width >= 561px)': { _mobile: { maxWidth: '[17rem]', marginLeft: 'auto' } },
      })}
    >
      <SiSpotify size='1.2rem' className={css({ flexShrink: '0', marginTop: '0.5' })} />
      <span
        aria-hidden='true'
        data-equalizer=''
        className={css({
          display: 'inline-flex',
          gap: '0.5',
          alignItems: 'center',
          flexShrink: '0',
          width: '4',
          height: '[.88rem]',
          marginLeft: '[.1rem]',
          '& > b': { width: '0.5', height: 'full', backgroundColor: 'var(--orange)' },
        })}
      >
        <b />
        <b />
        <b />
        <b />
      </span>
      <ExternalLink href={track.songUrl} className={css({ minWidth: '0' })}>
        <span className={css({ display: 'block', truncate: true })}>
          {track.title} · {track.artist}
        </span>
      </ExternalLink>
    </div>
  )
}
