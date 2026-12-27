import { randomBytes } from 'node:crypto'

import { sessions, users } from '@nelsonlaidev/db/schema/auth'
import { createId } from '@paralleldrive/cuid2'
import { test as base } from '@playwright/test'
import { eq } from 'drizzle-orm'

import { db } from '@/lib/db'

import { createSessionCookie } from '../utils/auth'

export const test = base.extend<{
  clipboard: 'granted' | 'denied' | undefined
  isolatedSession: {
    userId: string
    token: string
    otherToken: string
    expiresAt: Date
  }
}>({
  // Session changes and member posting limits must be isolated across runs.
  isolatedSession: async ({ context, page }, provide) => {
    const userId = createId()
    const token = createId()
    const otherToken = createId()
    const expiresAt = new Date(Date.now() + 86_400_000)
    const userAgent = await page.evaluate(() => navigator.userAgent)

    await db
      .insert(users)
      .values({ id: userId, name: 'Session Test User', email: `${userId}@example.invalid`, emailVerified: false })

    try {
      await db.insert(sessions).values([
        { id: createId(), userId, token, expiresAt, userAgent },
        { id: createId(), userId, token: otherToken, expiresAt, userAgent },
      ])

      await context.addCookies([createSessionCookie(token, expiresAt)])
      await provide({ userId, token, otherToken, expiresAt })
    } finally {
      await db.delete(users).where(eq(users.id, userId))
    }
  },
  clipboard: [undefined, { option: true }],
  context: async ({ context, clipboard, browserName }, provide) => {
    // Keep real clipboard permissions on Chromium. Other engines cannot grant
    // read access unattended, so capture writes only in tests that request it.
    if (clipboard === 'denied' || (clipboard === 'granted' && browserName !== 'chromium')) {
      await context.addInitScript((permission) => {
        let value = ''
        Object.defineProperty(navigator, 'clipboard', {
          value: {
            // Preserve the Clipboard API's promise contract for these in-memory operations.
            // oxlint-disable typescript/require-await
            async writeText(text: string) {
              if (permission === 'denied') {
                throw new DOMException('Clipboard access denied', 'NotAllowedError')
              }
              value = text
            },
            readText: async () => value,
            // oxlint-enable typescript/require-await
          },
        })
      }, clipboard)
    }

    await provide(context)
  },
  extraHTTPHeaders: async ({ extraHTTPHeaders }, provide) => {
    // Better Auth groups IPv6 clients by /64, so vary the documentation-only subnet for each test.
    const address = randomBytes(4)
    const ip = `2001:db8:${address.readUInt16BE(0).toString(16)}:${address.readUInt16BE(2).toString(16)}::1`

    await provide({
      ...extraHTTPHeaders,
      'cf-connecting-ip': ip,
      'x-real-ip': ip,
      'x-forwarded-for': ip,
    })
  },
})

export { expect } from '@playwright/test'
