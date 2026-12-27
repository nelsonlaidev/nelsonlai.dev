import type { Outputs } from '@nelsonlaidev/api/routers'

import { ORPCError } from '@orpc/client'

import { m } from '@/paraglide/messages'

type SpotifyOutput = Outputs['spotify'][keyof Outputs['spotify']]

export function getSpotifyStatus(query: { data: SpotifyOutput | undefined; error: unknown }, empty: string) {
  const { data, error } = query

  if (error instanceof ORPCError && error.code === 'FORBIDDEN') return m.spotify_not_authorized()
  if (error) return m.nav_unavailable()
  if (data === null || (data && 'reason' in data && data.reason === 'notConnected')) return m.common_not_connected()

  return empty
}
