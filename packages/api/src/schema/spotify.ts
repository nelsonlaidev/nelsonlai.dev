import * as z from 'zod'

export const SpotifyNowPlayingSchema = z.discriminatedUnion('isPlaying', [
  z.object({ isPlaying: z.literal(false), reason: z.literal('notConnected').optional() }),
  z.object({
    isPlaying: z.literal(true),
    songUrl: z.url(),
    imageUrl: z.url().nullable(),
    title: z.string(),
    artist: z.string(),
  }),
])
