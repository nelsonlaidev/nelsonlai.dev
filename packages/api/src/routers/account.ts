import { createHmac } from 'node:crypto'
import { BlockList, isIP } from 'node:net'

import { isAPIError } from '@nelsonlaidev/auth'
import { UpdateNameInputSchema } from '@nelsonlaidev/auth/schema'
import { users } from '@nelsonlaidev/db/schema/auth'
import { ORPCError } from '@orpc/server'
import { eq } from 'drizzle-orm'
import * as z from 'zod'

import { cache } from '../cache'
import { ENV } from '../env'
import { protectedProcedure, readOnly } from '../procedures'
import { AccountSessionsSchema, RevokeSessionInputSchema, UpdateAvatarInputSchema } from '../schema/account'

// These ranges are excluded from outgoing requests and never used as endpoints.
/* oxlint-disable sonarjs/no-hardcoded-ip */
const localNetworks = new BlockList()
localNetworks.addSubnet('0.0.0.0', 8)
localNetworks.addSubnet('10.0.0.0', 8)
localNetworks.addSubnet('100.64.0.0', 10)
localNetworks.addSubnet('127.0.0.0', 8)
localNetworks.addSubnet('169.254.0.0', 16)
localNetworks.addSubnet('172.16.0.0', 12)
localNetworks.addSubnet('192.168.0.0', 16)
localNetworks.addSubnet('224.0.0.0', 3)
localNetworks.addAddress('::', 'ipv6')
localNetworks.addAddress('::1', 'ipv6')
localNetworks.addSubnet('fc00::', 7, 'ipv6')
localNetworks.addSubnet('fe80::', 10, 'ipv6')
localNetworks.addSubnet('ff00::', 8, 'ipv6')
/* oxlint-enable sonarjs/no-hardcoded-ip */

async function resolveSessionLocation(ip: string | null) {
  if (!ip) return null

  const family = isIP(ip)
  if (!family || localNetworks.check(ip, family === 6 ? 'ipv6' : 'ipv4')) return null

  const key = createHmac('sha256', ENV.IP_ADDRESS_SALT).update('session-location:').update(ip).digest('base64url')
  const cached = await cache.account.location.get(key)
  if (cached !== null) return cached || null

  try {
    const response = await fetch(`https://api.nelsonlai.dev/ip/geo?ip=${encodeURIComponent(ip)}`, {
      headers: ENV.NELSONLAI_API_KEY ? { authorization: `Bearer ${ENV.NELSONLAI_API_KEY}` } : {},
      redirect: 'error',
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) {
      await response.body?.cancel()
      return null
    }

    const parsed = z.object({ country: z.string(), region: z.string() }).safeParse(await response.json())
    if (!parsed.success) return null

    const location = [parsed.data.region, parsed.data.country].filter(Boolean).join(', ')
    await cache.account.location.set(key, location)
    return location || null
  } catch {
    return null
  }
}

const accountSessionsProcedure = protectedProcedure
  .errors({ SESSION_NOT_FRESH: { message: 'Sign in again to manage your active sessions.' } })
  .use(async ({ next, errors }) => {
    try {
      return await next()
    } catch (error) {
      if (isAPIError(error) && error.body?.code === 'SESSION_NOT_FRESH') {
        throw errors.SESSION_NOT_FRESH({ cause: error })
      }
      throw error
    }
  })

const listSessions = accountSessionsProcedure
  .meta(readOnly)
  .output(AccountSessionsSchema)
  .handler(async ({ context }) => {
    const activeSessions = await context.auth.api.listSessions({ headers: context.headers })

    return activeSessions
      .map((session) => ({
        id: session.id,
        updatedAt: session.updatedAt,
        ipAddress: session.ipAddress === '' ? null : (session.ipAddress ?? null),
        userAgent: session.userAgent === '' ? null : (session.userAgent ?? null),
        isCurrentSession: session.id === context.session.session.id,
        location: null,
      }))
      .toSorted(
        (a, b) =>
          Number(b.isCurrentSession) - Number(a.isCurrentSession) || b.updatedAt.getTime() - a.updatedAt.getTime(),
      )
  })

const sessionLocations = accountSessionsProcedure
  .meta(readOnly)
  .output(z.record(z.string(), z.string().nullable()))
  .handler(async ({ context }) => {
    const sessions = await context.auth.api.listSessions({ headers: context.headers })
    const addresses = [...new Set(sessions.map((session) => session.ipAddress ?? null))]
    const locations = new Map<string | null, string | null>()
    for (let offset = 0; offset < addresses.length; offset += 4) {
      // Bound simultaneous requests for accounts with many devices.
      // oxlint-disable-next-line no-await-in-loop
      await Promise.all(
        addresses.slice(offset, offset + 4).map(async (ip) => {
          locations.set(ip, await resolveSessionLocation(ip))
        }),
      )
    }
    return Object.fromEntries(sessions.map((session) => [session.id, locations.get(session.ipAddress ?? null) ?? null]))
  })

const revokeSession = accountSessionsProcedure
  .input(RevokeSessionInputSchema)
  .output(z.object({ isCurrentSession: z.boolean() }))
  .handler(async ({ input, context }) => {
    const isCurrentSession = input.id === context.session.session.id

    if (isCurrentSession) {
      await context.auth.api.signOut({ headers: context.headers })
    } else {
      const activeSessions = await context.auth.api.listSessions({ headers: context.headers })
      const session = activeSessions.find((session) => session.id === input.id)

      if (!session) throw new ORPCError('NOT_FOUND')

      await context.auth.api.revokeSession({ headers: context.headers, body: { token: session.token } })
    }

    return { isCurrentSession }
  })

const updateName = protectedProcedure
  .input(UpdateNameInputSchema)
  .output(z.void())
  .handler(async ({ input, context }) => {
    await context.auth.api.updateUser({ headers: context.headers, body: input })
  })

const updateAvatar = protectedProcedure
  .input(UpdateAvatarInputSchema)
  .output(z.void())
  .handler(async ({ input, context }) => {
    await context.db.update(users).set({ avatarSeed: input.avatarSeed }).where(eq(users.id, context.session.user.id))
  })

export const accountRouter = {
  listSessions,
  sessionLocations,
  revokeSession,
  updateName,
  updateAvatar,
}
