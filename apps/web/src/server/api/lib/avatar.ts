import { checkRateLimit, ratelimit } from '@/server/rate-limit'

import { getAnonymousKey } from './anonymous-key'

export async function checkAvatarRateLimit(headers: Headers) {
  return checkRateLimit(ratelimit, `avatar:${getAnonymousKey(headers)}`)
}

export function getAvatarVersion(user: { avatarSeed?: number | null; role?: string | null }) {
  if (typeof user.avatarSeed === 'number') return String(user.avatarSeed)

  return user.role === 'admin' ? 'author' : 'default'
}
