import { Buffer } from 'node:buffer'

import * as z from 'zod'

export const spotifyScopes = ['user-read-currently-playing', 'user-top-read']

const endpoints = {
  nowPlaying: 'player/currently-playing',
  topTracks: 'top/tracks?time_range=short_term&limit=4',
  topArtists: 'top/artists?time_range=short_term&limit=4',
}

const SpotifyTokenSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().int().positive(),
  refresh_token: z.string().min(1).optional(),
  scope: z.string().optional(),
})

type SpotifyGrant =
  | { grant_type: 'authorization_code'; code: string; redirect_uri: string }
  | { grant_type: 'refresh_token'; refresh_token: string }

export async function exchangeSpotifyToken(clientId: string, clientSecret: string, grant: SpotifyGrant) {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(grant),
    signal: AbortSignal.timeout(10_000),
    redirect: 'error',
  })

  // Never include a partial token response in a JSON parsing error.
  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 400) {
      const failure = z.object({ error: z.string() }).safeParse(body)
      if (failure.data?.error === 'invalid_grant') return null
    }

    throw new Error(`Spotify token API error: ${response.status}`)
  }

  const token = SpotifyTokenSchema.safeParse(body)
  if (!token.success) throw new Error('Invalid Spotify token response')

  return token.data
}

export async function fetchSpotify(endpoint: keyof typeof endpoints, accessToken: string) {
  return fetch(`https://api.spotify.com/v1/me/${endpoints[endpoint]}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(10_000),
    redirect: 'error',
  })
}
