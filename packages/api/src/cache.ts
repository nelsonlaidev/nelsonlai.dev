import { createCache, redis } from '@nelsonlaidev/kv'
import * as z from 'zod'

import {
  CodingSchema,
  ContributionsSchema,
  TopArtistsSchema,
  TopTracksSchema,
  TrafficSchema,
  WeekSchema,
} from './schema/dashboard'
import { GithubStatsSchema } from './schema/github'
import { SpotifyNowPlayingSchema } from './schema/spotify'
import { WakatimeStatsSchema } from './schema/wakatime'

const GITHUB_STATS_TTL = 60 * 60
const WAKATIME_STATS_TTL = 5 * 60
const DASHBOARD_TTL = 15 * 60
const SPOTIFY_ACCESS_TOKEN_TTL = 60 * 60
const SPOTIFY_RETRY_PREFIX = 'spotify:retry-at'

export const cache = {
  account: {
    location: createCache('account:location', z.string(), 24 * 60 * 60),
  },
  github: {
    contributions: createCache('github:contributions:v2', ContributionsSchema.nullable(), DASHBOARD_TTL),
    stats: createCache('github:user:v3', GithubStatsSchema, GITHUB_STATS_TTL),
  },
  spotify: {
    retryAt: createCache(SPOTIFY_RETRY_PREFIX, z.number(), 300),
    async extendRetryAt(key: string, deadline: number) {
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
    },
    nowPlaying: createCache('spotify:now-playing', SpotifyNowPlayingSchema, 25),
    topTracks: createCache('spotify:top-tracks', TopTracksSchema, 60 * 60),
    topArtists: createCache('spotify:top-artists', TopArtistsSchema, 60 * 60),
    accessToken: createCache('spotify:access-token', z.string().min(1), SPOTIFY_ACCESS_TOKEN_TTL),
  },
  wakatime: {
    week: createCache('wakatime:week', WeekSchema, WAKATIME_STATS_TTL),
    history: createCache('wakatime:history:v2', CodingSchema, DASHBOARD_TTL),
    stats: createCache('wakatime:stats:v2', WakatimeStatsSchema, WAKATIME_STATS_TTL),
  },
  umami: {
    traffic: createCache('umami:traffic', TrafficSchema, DASHBOARD_TTL),
  },
}
