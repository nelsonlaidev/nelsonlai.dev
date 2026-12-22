import { sessions, users } from '@detent/db/schema/auth'
import { moderationLogs } from '@detent/db/schema/moderation'
import en from '@messages/en.json' with { type: 'json' }
import { createId } from '@paralleldrive/cuid2'
import { eq, inArray } from 'drizzle-orm'

import { db } from '@/lib/db'

import { TEST_UNIQUE_ID } from '../fixtures/auth'
import { expect, test } from '../fixtures/test'
import { a11y } from '../utils/a11y'
import { createSessionCookie } from '../utils/auth'

test.describe('admin route protection', () => {
  test.beforeEach(async ({ page }) => {
    const response = await page.request.get('/api/auth/get-session')

    await expect(response).toBeOK()
    expect(await response.json()).toMatchObject({
      user: { id: TEST_UNIQUE_ID, role: 'user' },
    })
  })

  for (const prefix of ['', '/zh-TW']) {
    for (const path of ['/admin', '/admin/users', '/admin/comments']) {
      test(`redirects regular members from ${prefix}${path} to ${prefix || '/'}`, async ({ page }) => {
        await page.goto(`${prefix}${path}`)

        await expect(page).toHaveURL(prefix || '/')
      })
    }
  }

  for (const path of [
    'admin/stats',
    'admin/user/list',
    'admin/comment/list',
    'admin/recentActivity',
    'admin/trends',
    'admin/moderate',
    'guestbook/reply',
  ]) {
    test(`rejects direct access to /api/rpc/${path} for regular members`, async ({ request }) => {
      const response = await request.post(`/api/rpc/${path}`, {
        data: { json: path === 'admin/trends' ? { days: 7, timezone: 'UTC' } : {} },
      })

      expect(response.status()).toBe(403)
      expect(await response.json()).toMatchObject({ json: { code: 'FORBIDDEN' } })
    })
  }
})

test('an isolated administrator can suspend and reactivate a member', async ({ context, page }) => {
  const adminId = createId()
  const memberId = createId()
  const token = createId()
  const expiresAt = new Date(Date.now() + 3_600_000)
  const email = `${memberId}@example.com`

  await db.insert(users).values([
    { id: adminId, role: 'admin', name: 'Test administrator', email: `${adminId}@example.com`, emailVerified: true },
    { id: memberId, role: 'user', name: memberId, email, emailVerified: true },
  ])

  try {
    await db.insert(sessions).values({ id: createId(), token, userId: adminId, expiresAt })
    await context.addCookies([createSessionCookie(token, expiresAt)])
    await page.goto('/admin/users')
    await page.getByLabel(en.admin_user_search).fill(email)
    const row = page.getByRole('row').filter({ hasText: memberId })
    await expect(row).toBeVisible()
    await a11y({ page })

    async function moderate(label: string) {
      await row.getByRole('button').first().click()
      await page.getByRole('dialog').getByRole('button', { name: label }).click()
      const confirm = page.getByRole('alertdialog')
      await expect(confirm).toBeVisible()
      await confirm.getByRole('button', { name: label }).click()
      await expect(confirm).toBeHidden()
      await expect
        .poll(async () => {
          const [member] = await db.select({ banned: users.banned }).from(users).where(eq(users.id, memberId))
          return member?.banned
        })
        .toBe(label === en.admin_suspend)
    }
    await moderate(en.admin_suspend)
    await moderate(en.admin_resume)
  } finally {
    await db.delete(moderationLogs).where(eq(moderationLogs.actorId, adminId))
    await db.delete(users).where(inArray(users.id, [adminId, memberId]))
  }
})
