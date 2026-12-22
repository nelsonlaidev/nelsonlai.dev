import { createHash } from 'node:crypto'

import { ORPCError } from '@orpc/server'
import * as z from 'zod'

import { cache } from '../cache'
import { ENV } from '../env'
import { exchangeSpotifyToken, fetchSpotify } from '../lib/spotify'
import { publicQuery } from '../procedures'
import { TopArtistsSchema, TopTracksSchema } from '../schema/dashboard'
import { SpotifyNowPlayingSchema } from '../schema/spotify'

const pendingTokens = new Map<string, Promise<string>>()
let retryAt = 0

const SpotifyPlaybackResponseSchema = z.object({
  is_playing: z.boolean(),
  item: z.object({ type: z.string() }).loose().nullable(),
})

// cspell:words scdn
const Images = z.array(z.object({ url: z.string().regex(/^https:\/\/i\.scdn\.co\//) })).optional()

const SpotifyTrackSchema = z.object({
  name: z.string(),
  external_urls: z.object({ spotify: z.string().regex(/^https:\/\/open\.spotify\.com\/track\//) }),
  album: z.object({ images: Images }).optional(),
  artists: z.array(z.object({ name: z.string() })).min(1),
})

function getCredentials() {
  const { SPOTIFY_CLIENT_ID: clientId, SPOTIFY_CLIENT_SECRET: clientSecret, SPOTIFY_REFRESH_TOKEN: refreshToken } = ENV

  if (!clientId || !clientSecret || !refreshToken) {
    return null
  }

  const cacheKey = createHash('sha256').update(`${clientId}:${refreshToken}`).digest('hex')
  return { clientId, clientSecret, refreshToken, cacheKey }
}

type Credentials = NonNullable<ReturnType<typeof getCredentials>>

async function getSpotifyAccess(credentials: Credentials, rejectedToken?: string) {
  const { clientId, clientSecret, refreshToken, cacheKey } = credentials
  const cached = await cache.spotify.accessToken.get(cacheKey)
  if (cached && cached !== rejectedToken) return cached

  // Playback and both rankings can request the same expired grant at once.
  const pending = pendingTokens.get(cacheKey)
  if (pending) return pending

  const refresh = async () => {
    if (cached) await cache.spotify.accessToken.del(cacheKey)

    const token = await exchangeSpotifyToken(clientId, clientSecret, {
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    })

    if (!token) throw new ORPCError('FORBIDDEN')

    await cache.spotify.accessToken.set(cacheKey, token.access_token, Math.max(1, token.expires_in - 30))
    return token.access_token
  }

  const request = refresh()
  pendingTokens.set(cacheKey, request)

  try {
    return await request
  } finally {
    pendingTokens.delete(cacheKey)
  }
}

async function spotifyRequest(endpoint: Parameters<typeof fetchSpotify>[0], credentials: Credentials) {
  if (retryAt <= Date.now()) retryAt = (await cache.spotify.retryAt.get(credentials.cacheKey)) ?? 0
  if (Date.now() < retryAt) throw new ORPCError('TOO_MANY_REQUESTS')

  const accessToken = await getSpotifyAccess(credentials)
  let response = await fetchSpotify(endpoint, accessToken)
  if (response.status === 401) {
    await response.body?.cancel()
    const renewed = await getSpotifyAccess(credentials, accessToken)

    response = await fetchSpotify(endpoint, renewed)
    if (response.status === 401 && (await cache.spotify.accessToken.get(credentials.cacheKey)) === renewed) {
      await cache.spotify.accessToken.del(credentials.cacheKey)
    }
  }

  if (!response.ok) await response.body?.cancel()
  if (response.status === 401 || response.status === 403) throw new ORPCError('FORBIDDEN')
  if (response.status === 429) {
    const seconds = Number(response.headers.get('Retry-After'))
    const delay = Number.isFinite(seconds) && seconds > 0 ? Math.min(Math.ceil(seconds), 300) : 30
    retryAt = Date.now() + delay * 1000
    await cache.spotify.retryAt.set(credentials.cacheKey, retryAt, delay)

    throw new ORPCError('TOO_MANY_REQUESTS')
  }

  if (!response.ok) throw new Error(`Spotify API error: ${response.status}`)

  return response.status === 204 ? null : response.json()
}

function trackDetails(track: z.infer<typeof SpotifyTrackSchema>) {
  return {
    songUrl: track.external_urls.spotify,
    title: track.name,
    artist: track.artists.map((artist) => artist.name).join(', '),
    imageUrl: track.album?.images?.[0]?.url ?? null,
  }
}

const getNowPlaying = publicQuery.output(SpotifyNowPlayingSchema).handler(async () => {
  const credentials = getCredentials()
  if (!credentials) return { isPlaying: false, reason: 'notConnected' }

  const cached = await cache.spotify.nowPlaying.get(credentials.cacheKey)
  if (cached !== null) return cached

  const body = await spotifyRequest('nowPlaying', credentials)
  const playback = body === null ? null : SpotifyPlaybackResponseSchema.parse(body)
  const track =
    playback?.is_playing && playback.item?.type === 'track' ? SpotifyTrackSchema.safeParse(playback.item) : null

  const result = track?.success
    ? { isPlaying: true as const, ...trackDetails(track.data) }
    : { isPlaying: false as const }

  await cache.spotify.nowPlaying.set(credentials.cacheKey, result)
  return result
})

const topTracks = publicQuery.output(TopTracksSchema.nullable()).handler(async () => {
  const credentials = getCredentials()
  if (!credentials) return null

  const cached = await cache.spotify.topTracks.get(credentials.cacheKey)
  if (cached !== null) return cached

  const body = await spotifyRequest('topTracks', credentials)
  if (!body) return []

  const { items } = z.object({ items: z.array(SpotifyTrackSchema) }).parse(body)
  const result = items.map((item) => trackDetails(item))

  await cache.spotify.topTracks.set(credentials.cacheKey, result)
  return result
})

const topArtists = publicQuery.output(TopArtistsSchema.nullable()).handler(async () => {
  const credentials = getCredentials()
  if (!credentials) return null

  const cached = await cache.spotify.topArtists.get(credentials.cacheKey)
  if (cached !== null) return cached

  const body = await spotifyRequest('topArtists', credentials)
  if (!body) return []

  const { items } = z
    .object({
      items: z.array(
        z.object({
          name: z.string(),
          external_urls: z.object({ spotify: z.string().regex(/^https:\/\/open\.spotify\.com\/artist\//) }),
          images: Images,
        }),
      ),
    })
    .parse(body)
  const result = items.map((artist) => ({
    name: artist.name,
    url: artist.external_urls.spotify,
    imageUrl: artist.images?.[0]?.url ?? null,
  }))

  await cache.spotify.topArtists.set(credentials.cacheKey, result)
  return result
})

export const spotifyRouter = {
  nowPlaying: getNowPlaying,
  topTracks,
  topArtists,
}
