import assert from 'node:assert/strict'

import en from '@messages/en.json' with { type: 'json' }
import { guestbookMessages, guestbookVisitors } from '@nelsonlaidev/db/schema/guestbook'
import { createId } from '@paralleldrive/cuid2'
import { eq, inArray } from 'drizzle-orm'

import { db } from '@/lib/db'

import { expect, test } from '../fixtures/test'

test('anonymous ownership starts on first post and stays with the same browser', async ({ page, context, request }) => {
  const body = `Guest note ${createId()}`
  await page.goto('/guestbook')
  await expect(page.getByRole('banner').getByRole('button', { name: en.common_labels_settings })).toBeEnabled()
  expect(await context.cookies()).not.toContainEqual(expect.objectContaining({ name: 'nl.guestbook' }))

  let visitorId: number | null | undefined
  try {
    await page.getByPlaceholder(en.guestbook_placeholder).fill(body)
    await page.getByRole('button', { name: en.guestbook_message_submit }).click()
    await expect(page.getByTestId('guestbook-messages-list').getByText(body, { exact: true })).toBeVisible()
    expect(await context.cookies()).toContainEqual(
      expect.objectContaining({ name: 'nl.guestbook', httpOnly: true, sameSite: 'Lax' }),
    )
    const message = await db.query.guestbookMessages.findFirst({ where: { body } })
    assert.ok(message?.visitorId, 'Guest message was not associated with a visitor')
    visitorId = message.visitorId
    expect(message.userId).toBeNull()

    const denied = await request.post('/api/rpc/guestbook/delete', { data: { json: { id: message.id } } })
    expect(denied.status()).toBe(401)
    const other = await context.newPage()
    await other.goto('/guestbook')
    const entry = other.getByTestId(`message-${message.id}`)
    await expect(entry).toContainText(body)
    await entry.getByRole('button', { name: en.common_like }).click()
    await expect(other.getByRole('dialog').getByRole('button', { name: /GitHub/ })).toBeVisible()
    await other.keyboard.press('Escape')
    await entry.getByRole('button', { name: en.common_delete, exact: true }).click()
    await other.getByRole('alertdialog').getByRole('button', { name: en.common_delete }).click()
    await expect(entry).toHaveCount(0)
    await page.reload()
    await expect(page.getByText(body, { exact: true })).toHaveCount(0)
    expect(await db.query.guestbookMessages.findFirst({ where: { id: message.id } })).toBeUndefined()
    expect(await db.query.guestbookVisitors.findFirst({ where: { id: visitorId } })).toBeUndefined()
  } finally {
    const [remaining] = await db
      .delete(guestbookMessages)
      .where(eq(guestbookMessages.body, body))
      .returning({ visitor: guestbookMessages.visitorId })
    const visitors = [visitorId, remaining?.visitor].filter((id) => id !== null && id !== undefined)
    await db.delete(guestbookVisitors).where(inArray(guestbookVisitors.id, visitors))
  }
})
