import { Ratelimit } from '@upstash/ratelimit'

import { redis } from './redis'

export const guestbookLimit = new Ratelimit({
  redis,
  prefix: 'guestbook:submit',
  limiter: Ratelimit.slidingWindow(5, '10 m'),
})

export const memberGuestbookLimit = new Ratelimit({
  redis,
  prefix: 'guestbook:member',
  limiter: Ratelimit.slidingWindow(10, '10 m'),
})

export const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(50, '10 s'),
})

export async function checkRateLimit(limiter: Ratelimit, key: string) {
  try {
    const { success, reason, pending } = await limiter.limit(key)

    // Handle background failures without delaying the rate limit decision.
    // oxlint-disable-next-line promise/prefer-await-to-then
    void pending.catch(() => {
      console.warn('[Rate limit] Background update failed')
    })

    if (reason !== 'timeout') return success ? 'allowed' : 'limited'
  } catch {
    // Redis may abort before the limiter reports its own timeout.
  }

  console.warn('[Rate limit] Shared limit unavailable')

  return 'unavailable'
}
