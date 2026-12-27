import { SiSpotify } from '@icons-pack/react-simple-icons'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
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
      className='mt-[.12rem] flex min-h-6 max-w-full items-center gap-1.75 text-muted-foreground min-[561px]:max-[801px]:ml-auto min-[561px]:max-[801px]:max-w-68'
    >
      <SiSpotify size='1.2rem' className='mt-0.5 shrink-0' />
      <span
        aria-hidden='true'
        data-equalizer=''
        className='ml-[.1rem] inline-flex h-[.88rem] w-4 shrink-0 items-center gap-0.5 [&>b]:h-full [&>b]:w-0.5 [&>b]:bg-orange'
      >
        <b />
        <b />
        <b />
        <b />
      </span>
      <ExternalLink href={track.songUrl} className='min-w-0'>
        <span className='block truncate'>
          {track.title} · {track.artist}
        </span>
      </ExternalLink>
    </div>
  )
}
