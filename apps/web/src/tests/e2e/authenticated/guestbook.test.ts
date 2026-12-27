import type { ListGuestbookMessagesOutputSchema } from '@nelsonlaidev/api/schema/guestbook'
import type * as z from 'zod'

import assert from 'node:assert/strict'

import en from '@messages/en.json' with { type: 'json' }
import { GUESTBOOK_MESSAGE_MAX_LENGTH } from '@nelsonlaidev/api/schema/guestbook'
import { users } from '@nelsonlaidev/db/schema/auth'
import { guestbookMessages } from '@nelsonlaidev/db/schema/guestbook'
import { createRange } from '@nelsonlaidev/utils'
import { createId } from '@paralleldrive/cuid2'
import { eq, inArray, sql } from 'drizzle-orm'

import { db } from '@/lib/db'

import { TEST_UNIQUE_ID } from '../fixtures/auth'
import { expect, test } from '../fixtures/test'
import { rejectRpc } from '../utils/rpc'
import { toastTitle } from '../utils/toast'

type MessageListOutput = z.infer<typeof ListGuestbookMessagesOutputSchema>

test.describe('guestbook page', () => {
  // These tests insert and remove messages from the same public list.
  test.describe.configure({ mode: 'default' })

  test.afterEach(async () => {
    await db.delete(guestbookMessages).where(eq(guestbookMessages.userId, TEST_UNIQUE_ID))
  })

  for (const [code, createTitle, deleteTitle] of [
    ['INTERNAL_SERVER_ERROR', en.error_create_message_failed, en.error_delete_message_failed],
    ['TOO_MANY_REQUESTS', en.error_too_many_requests, en.error_too_many_requests],
  ] as const) {
    test(`shows an error toast when posting a guestbook message returns ${code}`, async ({ page }) => {
      await rejectRpc(page, 'guestbook/create', code)
      await page.goto('/guestbook')
      const draft = page.getByRole('textbox')
      await draft.fill('Keep this draft')
      await page.getByRole('button', { name: en.guestbook_message_submit }).click()
      await expect(toastTitle(page, 'error', createTitle)).toBeVisible()
      await expect(draft).toHaveValue('Keep this draft')
    })

    test(`shows an error toast when deleting a guestbook message returns ${code}`, async ({ page }) => {
      const id = createId()
      await db.insert(guestbookMessages).values({ id, userId: TEST_UNIQUE_ID, body: 'Keep this message' })
      await rejectRpc(page, 'guestbook/delete', code)
      await page.goto('/guestbook')
      const message = page.getByTestId(`message-${id}`)
      await message.getByRole('button', { name: en.common_delete }).click()
      await page.getByRole('alertdialog').getByRole('button', { name: en.common_delete }).click()
      await expect(toastTitle(page, 'error', deleteTitle)).toBeVisible()
    })
  }

  test('retries a failed guestbook refresh from the global error toast', async ({ page }) => {
    await page.goto('/guestbook')
    const draft = page.getByRole('textbox')
    const body = createId()
    await draft.fill(body)
    await rejectRpc(page, 'guestbook/list', 'INTERNAL_SERVER_ERROR')
    await page.getByRole('button', { name: en.guestbook_message_submit }).click()
    const toast = page.locator('[data-slot="toast"][data-type="error"]')
    await expect(toast.getByText(en.common_error, { exact: true })).toBeVisible({
      timeout: 15_000,
    })
    await page.unroute('**/api/rpc/guestbook/list')
    await toast.getByRole('button', { name: en.common_retry }).click()
    await expect(page.getByTestId('guestbook-messages-list').getByText(body, { exact: true })).toBeVisible()
  })

  test('empty and whitespace messages fail inline and a valid edit clears the error', async ({
    page,
    isolatedSession,
  }) => {
    await page.goto('/guestbook')
    const input = page.getByPlaceholder(en.guestbook_placeholder)
    const send = page.getByRole('button', { name: en.guestbook_message_submit })
    await input.fill('  \n  ')
    await send.click()
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByText(en.error_message_cannot_be_empty)).toBeVisible()
    const message = `Reader ${createId()}`
    await input.fill(`  ${message}  `)
    await send.click()
    await expect(page.getByText(en.error_message_cannot_be_empty)).toBeHidden()
    await expect(input).toHaveValue('')
    await expect(page.getByTestId('guestbook-messages-list').getByText(message, { exact: true })).toBeVisible()
    expect(
      await db.query.guestbookMessages.findFirst({ where: { body: message, userId: isolatedSession.userId } }),
    ).toBeDefined()
  })

  test('the counter and stored message agree at the guestbook length limit', async ({ page, isolatedSession }) => {
    const body = 'x'.repeat(GUESTBOOK_MESSAGE_MAX_LENGTH)
    await page.goto('/guestbook')
    const editor = page.getByPlaceholder(en.guestbook_placeholder)
    await editor.fill(`${body}extra`)
    await expect(editor).toHaveValue(body)
    await expect(page.getByText(`${GUESTBOOK_MESSAGE_MAX_LENGTH}/${GUESTBOOK_MESSAGE_MAX_LENGTH}`)).toBeVisible()
    await page.getByRole('button', { name: en.guestbook_message_submit }).click()
    await expect(page.getByTestId('guestbook-messages-list').getByText(body, { exact: true })).toBeVisible()
    await expect(page.getByText(`0/${GUESTBOOK_MESSAGE_MAX_LENGTH}`, { exact: true })).toBeVisible()
    const rejected = await page.request.post('/api/rpc/guestbook/create', { data: { json: { body: `${body}x` } } })
    expect(rejected.status()).toBe(400)
    expect(await db.$count(guestbookMessages, eq(guestbookMessages.userId, isolatedSession.userId))).toBe(1)
  })

  test('submits a message', async ({ page, isolatedSession }) => {
    const message = createId()

    await page.goto('/guestbook')

    await page.getByRole('textbox').fill(message)

    await page.getByRole('button', { name: en.guestbook_message_submit, exact: true }).click()
    await expect(page.getByText(en.success_message_created, { exact: true })).toContainText(en.success_message_created)

    await expect(page.getByTestId('guestbook-messages-list').getByText(message)).toBeVisible()
    expect(await db.query.guestbookMessages.findFirst({ where: { body: message } })).toMatchObject({
      userId: isolatedSession.userId,
    })
  })

  test('the member posting limit rejects the eleventh message and preserves the unsent draft', async ({
    page,
    isolatedSession,
  }) => {
    await page.goto('/guestbook')
    const editor = page.getByPlaceholder(en.guestbook_placeholder)
    const draft = `Unsent ${createId()}`
    await editor.fill(draft)

    // The sliding window rounds down the previous bucket's weighted count.
    // Keep the entire burst in one ten-minute bucket to test the exact limit.
    const windowMs = 10 * 60_000
    await expect.poll(() => windowMs - (Date.now() % windowMs), { timeout: 12_000 }).toBeGreaterThan(10_000)
    const posts = await Promise.all(
      Array.from({ length: 10 }, async (_, index) =>
        page.request.post('/api/rpc/guestbook/create', { data: { json: { body: `Note ${index}` } } }),
      ),
    )
    await Promise.all(posts.map(async (response) => expect(response).toBeOK()))

    const submitted = page.waitForResponse('**/api/rpc/guestbook/create')
    await page.getByRole('button', { name: en.guestbook_message_submit }).click()
    const response = await submitted
    expect(response.status()).toBe(429)
    await expect(toastTitle(page, 'error', en.error_too_many_requests)).toBeVisible()
    await expect(editor).toHaveValue(draft)
    expect(await db.$count(guestbookMessages, eq(guestbookMessages.userId, isolatedSession.userId))).toBe(10)
  })

  test('guestbook likes persist, can be removed and roll back after an error', async ({ page }) => {
    const id = createId()
    await db.insert(guestbookMessages).values({ id, userId: TEST_UNIQUE_ID, body: `Message ${id}` })
    await page.goto('/guestbook')
    const like = page.getByTestId(`message-${id}`).getByRole('button', { name: en.common_like })
    await expect(like).toHaveAttribute('aria-pressed', 'false')
    await like.click()
    await expect(like).toHaveAttribute('aria-pressed', 'true')
    await expect(like).toBeEnabled()
    await page.reload()
    await expect(like).toHaveAttribute('aria-pressed', 'true')
    await expect(like).toHaveAccessibleDescription(`${en.admin_dashboard_stats_likes} 1`)
    await like.click()
    await expect(like).toHaveAttribute('aria-pressed', 'false')
    await expect(like).toBeEnabled()
    await rejectRpc(page, 'guestbook/like', 'INTERNAL_SERVER_ERROR')
    await like.click()
    await expect(page.locator('[data-slot="toast"][data-type="error"]')).toBeVisible()
    await expect(like).toHaveAttribute('aria-pressed', 'false')
    await expect(like).toHaveAccessibleDescription(`${en.admin_dashboard_stats_likes} 0`)
  })

  test('deletes a message', async ({ page }) => {
    const id = createId()

    await db.insert(guestbookMessages).values({
      id,
      body: 'Test message',
      userId: TEST_UNIQUE_ID,
    })

    await page.goto('/guestbook')

    const messageBlock = page.getByTestId(`message-${id}`)
    await expect(messageBlock).toBeVisible()
    await messageBlock.getByRole('button', { name: en.common_delete, exact: true }).click()

    const deleteDialog = page.getByRole('alertdialog')
    await expect(deleteDialog).toBeVisible()
    await deleteDialog.getByRole('button', { name: en.common_delete, exact: true }).click()

    await expect(messageBlock).toBeHidden()
    await expect(page.getByText(en.success_message_deleted, { exact: true })).toContainText(en.success_message_deleted)
  })

  test("cannot delete another user's message through the UI or API", async ({ page }) => {
    const userId = createId()
    const id = createId()
    await db
      .insert(users)
      .values({ id: userId, name: 'Other Guestbook User', email: `${userId}@example.com`, emailVerified: false })

    try {
      await db.insert(guestbookMessages).values({ id, body: `Other message ${id}`, userId })
      await page.goto('/guestbook')

      const message = page.getByTestId(`message-${id}`)
      await expect(message).toBeVisible()
      await expect(message.getByRole('button', { name: en.common_delete, exact: true })).toBeHidden()

      const response = await page.request.post('/api/rpc/guestbook/delete', { data: { json: { id } } })
      expect(response.status()).toBe(404)
      expect(await response.json()).toMatchObject({ json: { code: 'NOT_FOUND' } })

      await page.reload()
      await expect(message).toBeVisible()
      expect(await db.query.guestbookMessages.findFirst({ where: { id: id } })).toMatchObject({ userId })
    } finally {
      await db.delete(users).where(eq(users.id, userId))
    }
  })

  test.describe('pagination boundaries', () => {
    for (const count of [0, 9, 10, 11]) {
      test.describe(`${count} messages`, () => {
        const limit = 10
        let records: Array<
          typeof guestbookMessages.$inferInsert & {
            id: string
          }
        >
        let initialCursor: MessageListOutput['nextCursor']
        let expectedPages: Array<{
          ids: string[]
          nextCursor: MessageListOutput['nextCursor']
        }>

        test.beforeEach(async () => {
          const prefix = `pagination-${createId()}`
          const oldest = await db.query.guestbookMessages.findFirst({
            columns: { createdAt: true },
            orderBy: { createdAt: 'asc' },
          })

          // Keep this cursor range before the public messages used by the other tests.
          const createdAt = new Date((oldest?.createdAt.getTime() ?? Date.now()) - 60_000)
          records = createRange(count).map((index) => ({
            id: `${prefix}-${String(index).padStart(2, '0')}`,
            body: `Pagination message ${index}`,
            userId: TEST_UNIQUE_ID,
            createdAt,
          }))

          initialCursor = { createdAt: new Date(createdAt.getTime() + 1).toISOString(), id: prefix }
          const ordered = records.toReversed()
          const visible = ordered.slice(0, limit)
          const lastVisible = visible.at(-1)

          expectedPages = [
            {
              ids: visible.map(({ id }) => id),
              nextCursor:
                count > limit && lastVisible ? { createdAt: createdAt.toISOString(), id: lastVisible.id } : undefined,
            },
          ]
          if (count > limit) {
            expectedPages.push({ ids: ordered.slice(limit).map(({ id }) => id), nextCursor: undefined })
          }

          if (records.length > 0) await db.insert(guestbookMessages).values(records)
        })

        test.afterEach(async () => {
          if (records.length > 0) {
            await db.delete(guestbookMessages).where(
              inArray(
                guestbookMessages.id,
                records.map(({ id }) => id),
              ),
            )
          }
        })

        test('returns each page once and omits the cursor on the final page', async ({ request }) => {
          let cursor = initialCursor

          // Each request must use the cursor returned by the previous page.
          // oxlint-disable no-await-in-loop
          for (const expected of expectedPages) {
            const response = await request.post('/api/rpc/guestbook/list', { data: { json: { limit, cursor } } })
            await expect(response).toBeOK()

            const body = (await response.json()) as {
              json: MessageListOutput
            }

            expect(body.json.messages).toMatchObject(expected.ids.map((id) => ({ id })))
            expect(body.json.messages).toHaveLength(expected.ids.length)
            expect(body.json.nextCursor).toEqual(expected.nextCursor)

            cursor = body.json.nextCursor
          }
          // oxlint-enable no-await-in-loop
        })
      })
    }
  })

  test('recent visitors link to their newest message and support paging and message sorting', async ({ page }) => {
    const accounts = Array.from({ length: 16 }, (_, i) => ({
      id: createId(),
      name: `Guest reader ${i}`,
      email: `${createId()}@example.invalid`,
      emailVerified: true,
      role: 'user',
    }))
    const now = Date.now()
    const notes = accounts.map((user, i) => ({
      id: createId(),
      userId: user.id,
      body: `Test note ${user.id}`,
      createdAt: new Date(now - i * 1000),
    }))
    const newest = accounts[0]
    const latest = notes[0]
    assert.ok(newest && latest, 'Missing visitor data')
    const previous = { id: createId(), userId: newest.id, body: 'Previous note', createdAt: new Date(now - 17_000) }
    await db.insert(users).values(accounts)
    try {
      await db.insert(guestbookMessages).values([...notes, previous])
      await page.goto('/guestbook')
      const display = page.locator('#visitor-display')
      const visitor = display.locator(`#visitor-${newest.id}`)
      await expect(visitor).toHaveCount(1)
      await expect(visitor).toHaveAccessibleName(new RegExp(latest.body))
      const next = page.getByRole('button', { name: en.guestbook_next })
      await next.click()
      await expect(visitor).toHaveCount(0)
      await page.getByRole('button', { name: en.guestbook_prev }).click()
      await visitor.click()
      const message = page.getByTestId(`message-${latest.id}`)
      await expect(message).toHaveAttribute('data-flash', 'true')
      await expect(message).toBeInViewport()
      const sort = page.getByRole('combobox', { name: en.blog_comments_sort_by })
      await sort.click()
      await page.getByRole('option', { name: en.studio_oldest }).click()
      const first = page.getByTestId('guestbook-messages-list').locator('[data-testid^="message-"]').first()
      await expect(first).not.toHaveAttribute('data-testid', `message-${latest.id}`)
      await sort.click()
      await page.getByRole('option', { name: en.studio_newest }).click()
      await expect(first).toHaveAttribute('data-testid', `message-${latest.id}`)
    } finally {
      await db.delete(users).where(
        inArray(
          users.id,
          accounts.map((user) => user.id),
        ),
      )
    }
  })

  test('loads every message once after timestamps are rounded to milliseconds', async ({ page }) => {
    const prefix = `pagination-${createId()}`
    const records = createRange(23).map((index) => ({
      // Reverse timestamp groups relative to IDs so ordering cannot rely on the ID alone.
      id: `${prefix}-${String((7 - Math.floor(index / 3)) * 3 + (index % 3)).padStart(2, '0')}`,
      body: `${prefix} message ${index}`,
      userId: TEST_UNIQUE_ID,
      // Let PostgreSQL round SQL inputs so the fixture exercises the stored column precision.
      createdAt: sql`'2040-01-01T00:00:00.123456Z'::timestamptz + ${Math.floor(index / 3)} * interval '1 millisecond'`,
    }))

    await db.insert(guestbookMessages).values(records)

    try {
      const response = await page.request.post('/api/rpc/guestbook/list', {
        data: {
          json: {
            limit: 1,
            cursor: { createdAt: '2040-01-01T00:00:00.126Z', id: records[9]?.id },
          },
        },
      })

      await expect(response).toBeOK()
      expect(await response.json()).toMatchObject({
        json: {
          messages: [{ id: records[8]?.id }],
          nextCursor: { createdAt: '2040-01-01T00:00:00.125Z', id: records[8]?.id },
        },
      })

      await page.goto('/guestbook')
      const loaded = page.getByTestId(new RegExp(`^message-${prefix}-`))
      await expect(loaded).toHaveCount(8)

      await expect(async () => {
        await loaded.last().scrollIntoViewIfNeeded()
        await page.mouse.wheel(0, 1000)

        await expect(loaded).toHaveCount(records.length, { timeout: 1000 })
      }).toPass({ timeout: 15_000 })

      const expectedIds = records.map(({ id }) => `message-${id}`).toReversed()
      expect(
        await loaded.evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid'))),
      ).toEqual(expectedIds)
    } finally {
      await db.delete(guestbookMessages).where(
        inArray(
          guestbookMessages.id,
          records.map(({ id }) => id),
        ),
      )
    }
  })
})
