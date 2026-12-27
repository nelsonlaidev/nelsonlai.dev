import fs from 'node:fs/promises'
import path from 'node:path'

import { accounts, sessions, users } from '@nelsonlaidev/db/schema/auth'
import { test as setup } from '@playwright/test'

import { db } from '@/lib/db'

import { TEST_UNIQUE_ID, TEST_USER } from '../fixtures/auth'
import { createSessionCookie } from '../utils/auth'

const authStoragePath = path.join(import.meta.dirname, '../.auth/user.json')

setup('setup auth', async () => {
  const expiresAt = new Date(Date.now() + 7 * 86_400_000)
  const now = new Date()

  await db.transaction(async (tx) => {
    const member = {
      name: TEST_USER.name,
      email: TEST_USER.email,
      emailVerified: false,
      role: 'user',
      image: TEST_USER.image,
      avatarSeed: null,
      banned: false,
      banReason: null,
      banExpires: null,
      updatedAt: now,
    } as const

    await tx
      .insert(users)
      .values({ id: TEST_UNIQUE_ID, createdAt: now, ...member })
      .onConflictDoUpdate({ target: users.id, set: member })

    await tx
      .insert(accounts)
      .values({
        id: TEST_UNIQUE_ID,
        accountId: TEST_USER.accountId,
        providerId: 'github',
        userId: TEST_UNIQUE_ID,
        accessToken: 'gho_000',
        scope: 'read:user,user:email',
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing({ target: accounts.id })

    await tx
      .insert(sessions)
      .values({
        id: TEST_UNIQUE_ID,
        token: TEST_USER.sessionToken,
        userId: TEST_UNIQUE_ID,
        expiresAt,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: sessions.token,
        set: { expiresAt, createdAt: now, updatedAt: now },
      })
  })

  const cookieObject = createSessionCookie(TEST_USER.sessionToken, expiresAt)

  const authDir = path.dirname(authStoragePath)
  await fs.mkdir(authDir, { recursive: true })
  await fs.writeFile(authStoragePath, JSON.stringify({ cookies: [cookieObject], origins: [] }, null, 2))
})
