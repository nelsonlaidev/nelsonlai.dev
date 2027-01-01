import { createHash } from 'node:crypto'

import { ORPCError } from '@orpc/server'
import * as z from 'zod'

import { ENV } from '@/env'
import { TopArtistsSchema, TopTracksSchema } from '@/schemas/dashboard'
import { createCache } from '@/server/cache'
import { redis } from '@/server/redis'

import { exchangeSpotifyToken, fetchSpotify } from '../lib/spotify'
import { publicQuery } from '../procedures'

const SpotifyNowPlayingSchema = z.discriminatedUnion('isPlaying', [
  z.object({ isPlaying: z.literal(false), reason: z.literal('notConnected').optional() }),
  z.object({
    isPlaying: z.literal(true),
    songUrl: z.url(),
    imageUrl: z.url().nullable(),
    title: z.string(),
    artist: z.string(),
  }),
])

const SPOTIFY_RETRY_PREFIX = 'spotify:retry-at'
const retryAtCache = createCache(SPOTIFY_RETRY_PREFIX, z.number(), 300)
const nowPlayingCache = createCache('spotify:now-playing', SpotifyNowPlayingSchema, 25)
const topTracksCache = createCache('spotify:top-tracks', TopTracksSchema, 60 * 60)
const topArtistsCache = createCache('spotify:top-artists', TopArtistsSchema, 60 * 60)
const accessTokenCache = createCache('spotify:access-token', z.string().min(1), 60 * 60)

let retryAt = 0

async function extendRetryAt(key: string, deadline: number) {
  // cspell:words PXAT
  // Concurrent workers can receive different delays for the same grant.
  try {
    return await redis.eval<[number], number>(
      `local current = tonumber(redis.call('GET', KEYS[1]) or '0') or 0
             local deadline = tonumber(ARGV[1])
             if current >= deadline then return current end
             redis.call('SET', KEYS[1], ARGV[1], 'PXAT', ARGV[1])
             return deadline`,
      [`${SPOTIFY_RETRY_PREFIX}:${key}`],
      [deadline],
    )
  } catch {
    console.warn('[Spotify] Could not persist the retry deadline')
    return deadline
  }
}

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
  const cached = await accessTokenCache.get(cacheKey)
  if (cached && cached !== rejectedToken) return cached

  // Playback and both rankings can request the same expired grant at once.
  return accessTokenCache.deduplicate(cacheKey, async () => {
    if (cached) await accessTokenCache.del(cacheKey)

    const token = await exchangeSpotifyToken(clientId, clientSecret, {
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    })

    if (!token) throw new ORPCError('FORBIDDEN')

    await accessTokenCache.set(cacheKey, token.access_token, Math.max(1, token.expires_in - 30))
    return token.access_token
  })
}

async function spotifyRequest(endpoint: Parameters<typeof fetchSpotify>[0], credentials: Credentials) {
  if (retryAt <= Date.now()) {
    const stored = await retryAtCache.get(credentials.cacheKey)
    retryAt = Math.max(retryAt, stored ?? 0)
  }
  if (Date.now() < retryAt) throw new ORPCError('TOO_MANY_REQUESTS')

  const accessToken = await getSpotifyAccess(credentials)
  let response = await fetchSpotify(endpoint, accessToken)
  if (response.status === 401) {
    await response.body?.cancel()
    const renewed = await getSpotifyAccess(credentials, accessToken)

    response = await fetchSpotify(endpoint, renewed)
    if (response.status === 401 && (await accessTokenCache.get(credentials.cacheKey)) === renewed) {
      await accessTokenCache.del(credentials.cacheKey)
    }
  }

  if (!response.ok) await response.body?.cancel()
  if (response.status === 401 || response.status === 403) throw new ORPCError('FORBIDDEN')
  if (response.status === 429) {
    const seconds = Number(response.headers.get('Retry-After'))
    const delay = Number.isFinite(seconds) && seconds > 0 ? Math.min(Math.ceil(seconds), 300) : 30
    const deadline = Date.now() + delay * 1000
    if (deadline > retryAt) {
      retryAt = deadline
      const stored = await extendRetryAt(credentials.cacheKey, deadline)
      retryAt = Math.max(retryAt, stored)
    }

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

  return nowPlayingCache.getOrLoad(credentials.cacheKey, async () => {
    const body = await spotifyRequest('nowPlaying', credentials)
    const playback = body === null ? null : SpotifyPlaybackResponseSchema.parse(body)
    const track =
      playback?.is_playing && playback.item?.type === 'track' ? SpotifyTrackSchema.safeParse(playback.item) : null

    const result = track?.success
      ? { isPlaying: true as const, ...trackDetails(track.data) }
      : { isPlaying: false as const }

    return result
  })
})

const topTracks = publicQuery.output(TopTracksSchema.nullable()).handler(async () => {
  const credentials = getCredentials()
  if (!credentials) return null

  return topTracksCache.getOrLoad(credentials.cacheKey, async () => {
    const body = await spotifyRequest('topTracks', credentials)
    if (!body) return []

    const { items } = z.object({ items: z.array(SpotifyTrackSchema) }).parse(body)
    const result = items.map((item) => trackDetails(item))

    return result
  })
})

const topArtists = publicQuery.output(TopArtistsSchema.nullable()).handler(async () => {
  const credentials = getCredentials()
  if (!credentials) return null

  return topArtistsCache.getOrLoad(credentials.cacheKey, async () => {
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

    return result
  })
})

export const spotifyRouter = {
  nowPlaying: getNowPlaying,
  topTracks,
  topArtists,
}
