import type { Page } from '@playwright/test'

import en from '@messages/en.json' with { type: 'json' }
import { sessions, users } from '@nelsonlaidev/db/schema/auth'
import { comments } from '@nelsonlaidev/db/schema/comments'
import { guestbookMessages } from '@nelsonlaidev/db/schema/guestbook'
import { moderationLogs } from '@nelsonlaidev/db/schema/moderation'
import { createRange } from '@nelsonlaidev/utils'
import { createId } from '@paralleldrive/cuid2'
import { eq, inArray } from 'drizzle-orm'

import { db } from '@/lib/db'

import { COMMENT_SUBMIT_AND_VIEW_POST_SLUG } from '../fixtures/posts'
import { expect, test as base } from '../fixtures/test'
import { a11y } from '../utils/a11y'
import { createSessionCookie } from '../utils/auth'
import { rejectRpc } from '../utils/rpc'
import { toastTitle } from '../utils/toast'

const test = base.extend<{
  administrator: { id: string; token: string; expiresAt: Date }
  member: { id: string; email: string }
  thread: { parent: string; reply: string }
}>({
  administrator: async ({}, provide) => {
    const id = createId()
    const token = createId()
    const expiresAt = new Date(Date.now() + 3_600_000)
    await db
      .insert(users)
      .values({ id, role: 'admin', name: 'Test administrator', email: `${id}@example.invalid`, emailVerified: true })
    try {
      await db.insert(sessions).values({ id: createId(), token, userId: id, expiresAt })
      await provide({ id, token, expiresAt })
    } finally {
      await db.delete(moderationLogs).where(eq(moderationLogs.actorId, id))
      await db.delete(users).where(eq(users.id, id))
    }
  },
  storageState: async ({ administrator }, provide) => {
    await provide({ cookies: [createSessionCookie(administrator.token, administrator.expiresAt)], origins: [] })
  },
  member: async ({}, provide) => {
    const id = createId()
    const email = `${id}@example.invalid`
    await db.insert(users).values({ id, role: 'user', name: id, email, emailVerified: true })
    try {
      await provide({ id, email })
    } finally {
      await db.delete(users).where(eq(users.id, id))
    }
  },
  thread: async ({ member }, provide) => {
    const parent = createId()
    const reply = createId()
    const entry = { postSlug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG, userId: member.id }
    await db.insert(comments).values([
      { ...entry, id: parent, body: `Question ${parent}` },
      { ...entry, id: reply, body: `Answer ${reply}`, parentId: parent },
    ])
    try {
      await provide({ parent, reply })
    } finally {
      await db.delete(comments).where(eq(comments.id, reply))
      await db.delete(comments).where(eq(comments.id, parent))
    }
  },
})

async function openDirectoryEntry(page: Page, label: string, query: string) {
  await page.getByLabel(label).fill(query)
  const row = page.getByRole('row').filter({ hasText: query })
  await expect(row).toBeVisible()
  await row.getByRole('button').first().click()
  await expect(page.locator('#directory-detail')).toBeVisible()
}

async function confirmModeration(page: Page, label: string) {
  await page.locator('#directory-detail').getByRole('button', { name: label }).click()
  const confirm = page.getByRole('alertdialog')
  await confirm.getByRole('button', { name: label }).click()
  await expect(confirm).toBeHidden()
  await expect(toastTitle(page, 'success', en.admin_saved)).toBeVisible()
  await expect(page.locator('#directory-detail')).toBeHidden()
}

test('suspending a member revokes their sessions and reactivation restores access to the directory', async ({
  page,
  member,
  administrator,
}) => {
  await db
    .insert(sessions)
    .values({ id: createId(), token: createId(), userId: member.id, expiresAt: administrator.expiresAt })
  await page.goto('/admin/users')
  await openDirectoryEntry(page, en.admin_user_search, member.email)
  await confirmModeration(page, en.admin_suspend)
  expect(await db.query.users.findFirst({ where: { id: member.id } })).toMatchObject({ banned: true })
  expect(await db.query.sessions.findFirst({ where: { userId: member.id } })).toBeUndefined()
  await page.getByRole('button', { name: new RegExp(en.admin_suspended) }).click()
  await openDirectoryEntry(page, en.admin_user_search, member.email)
  await confirmModeration(page, en.admin_resume)
  await expect(page.getByRole('row').filter({ hasText: member.email })).toHaveCount(0)
  expect(await db.query.users.findFirst({ where: { id: member.id } })).toMatchObject({ banned: false })
})

test('administrator accounts cannot be suspended from the directory', async ({ page, administrator }) => {
  await page.goto('/admin/users')
  await page.getByRole('button', { name: new RegExp(en.admin_admins) }).click()
  await openDirectoryEntry(page, en.admin_user_search, `${administrator.id}@example.invalid`)
  await expect(page.getByText(en.admin_protected)).toBeVisible()
  await expect(page.getByRole('button', { name: en.admin_suspend, exact: true })).toHaveCount(0)
})

test('user search keeps private text out of the URL and clears an empty filter', async ({ page, member }) => {
  await page.goto('/admin/users')
  const input = page.getByLabel(en.admin_user_search)
  await input.fill(member.email)
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await expect(page.locator('tbody')).toContainText(member.email)
  expect(page.url()).not.toContain(member.id)
  await expect(input).toHaveCSS('opacity', '1')
  await a11y({ page })

  await input.fill(`missing-${member.id}`)
  await expect(page.getByText(en.admin_empty)).toBeVisible()
  await page.getByRole('button', { name: en.admin_clear, exact: true }).click()
  await expect(input).toHaveValue('')
  await expect(input).toBeFocused()
  await expect(page.getByText(en.admin_empty)).toBeHidden()
})

test('sorted member pages have no overlap and changing page size resets pagination', async ({ page }) => {
  const prefix = createId()
  const accounts = createRange(12).map((i) => ({
    id: createId(),
    name: `${prefix} ${String(12 - i).padStart(2, '0')}`,
    role: 'user',
    email: `${prefix}-${i}@example.invalid`,
    emailVerified: true,
  }))
  await db.insert(users).values(accounts)
  try {
    await page.goto('/admin/users')
    await page.getByLabel(en.admin_user_search).fill(prefix)
    await expect(page.getByText('1–10 / 12', { exact: true })).toBeVisible()
    await page.getByRole('combobox', { name: en.admin_filter }).click()
    await page.getByRole('option', { name: en.admin_members, exact: true }).click()
    await page.getByRole('combobox', { name: en.admin_sort }).click()
    await page.getByRole('option', { name: en.admin_az }).click()
    const names = accounts.map((user) => user.name).toSorted()
    const rows = page.locator('tbody strong')
    await expect(rows).toHaveText(names.slice(0, 10))
    const next = page.getByRole('button', { name: en.admin_pagination_go_to_next_page })
    await next.click()
    await expect(rows).toHaveText(names.slice(10))
    await expect(next).toBeDisabled()
    await expect(page).toHaveURL(/page=2/)
    await page.getByRole('combobox', { name: en.admin_pagination_rows_per_page }).click()
    await page.getByRole('option', { name: '25', exact: true }).click()
    await expect(rows).toHaveText(names)
    await expect(page.getByRole('button', { name: en.admin_pagination_go_to_previous_page })).toBeDisabled()
  } finally {
    await db.delete(users).where(
      inArray(
        users.id,
        accounts.map((user) => user.id),
      ),
    )
  }
})

test('an out-of-range directory URL returns to the last available page', async ({ page }) => {
  await page.goto('/admin/users?page=999999')
  await expect(page).not.toHaveURL(/page=999999/)
  await expect(page.locator('tbody button').first()).toBeVisible()
  await expect(page.getByRole('button', { name: en.admin_pagination_go_to_next_page })).toBeDisabled()
})

test('moderation hides a comment, records both changes and restores the original body', async ({
  page,
  thread,
  administrator,
}) => {
  await page.goto('/admin/comments')
  await openDirectoryEntry(page, en.admin_comment_search, thread.parent)
  await confirmModeration(page, en.admin_remove)
  expect(await db.query.comments.findFirst({ where: { id: thread.parent } })).toMatchObject({
    isDeleted: true,
    body: `Question ${thread.parent}`,
  })
  await page.getByRole('button', { name: new RegExp(en.admin_deleted) }).click()
  await openDirectoryEntry(page, en.admin_comment_search, thread.parent)
  await confirmModeration(page, en.admin_restore)
  await expect(page.getByText(en.admin_empty)).toBeVisible()
  expect(await db.query.comments.findFirst({ where: { id: thread.parent } })).toMatchObject({
    isDeleted: false,
    body: `Question ${thread.parent}`,
  })
  const logs = await db.query.moderationLogs.findMany({
    where: { actorId: administrator.id, targetId: thread.parent },
    orderBy: { createdAt: 'asc' },
  })
  expect(logs.map((log) => log.action)).toEqual(['remove', 'restore'])
})

test('reply details link to the exact thread and back to its author', async ({ page, thread, member }) => {
  await page.goto('/admin/comments')
  await page.getByRole('button', { name: new RegExp(en.admin_replies) }).click()
  await openDirectoryEntry(page, en.admin_comment_search, thread.reply)
  const details = page.locator('#directory-detail')
  await expect(details).toContainText(`Question ${thread.parent}`)
  const href = await details.getByRole('link', { name: en.admin_see_post }).getAttribute('href')
  const post = new URL(href ?? '', page.url())
  expect(post.pathname).toBe(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
  expect(post.searchParams.get('comment')).toBe(thread.parent)
  expect(post.searchParams.get('reply')).toBe(thread.reply)
  await details.getByRole('link', { name: en.admin_see_user }).click()
  await expect(page).toHaveURL(new RegExp(`open=${member.id}`))
  await expect(details).toContainText(member.email)
  await details.getByRole('link', { name: en.admin_see_comments }).click()
  await expect(page).toHaveURL(new RegExp(`user=${member.id}`))
  await expect(page.locator('tbody tr')).toHaveCount(2)
  await expect(page.locator('tbody')).toContainText(thread.reply)
})

for (const resource of ['users', 'comments'] as const) {
  const account = resource === 'users'
  const label = account ? en.admin_suspend : en.admin_remove
  const search = account ? en.admin_user_search : en.admin_comment_search

  test(`canceling a moderation action in ${resource} leaves the entry and log unchanged`, async ({
    page,
    thread,
    member,
    administrator,
  }) => {
    await page.goto(`/admin/${resource}`)
    await openDirectoryEntry(page, search, account ? member.email : thread.parent)
    await page.locator('#directory-detail').getByRole('button', { name: label }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: en.common_cancel }).click()
    await expect(page.getByRole('alertdialog')).toBeHidden()
    await expect(page.locator('#directory-detail').getByRole('button', { name: label })).toBeEnabled()
    expect(await db.query.moderationLogs.findFirst({ where: { actorId: administrator.id } })).toBeUndefined()
  })

  test(`failed moderation in ${resource} keeps the confirmation available for retry`, async ({
    page,
    thread,
    member,
  }) => {
    await rejectRpc(page, 'admin/moderate', 'INTERNAL_SERVER_ERROR')
    await page.goto(`/admin/${resource}`)
    await openDirectoryEntry(page, search, account ? member.email : thread.parent)
    await page.locator('#directory-detail').getByRole('button', { name: label }).click()
    const confirm = page.getByRole('alertdialog').getByRole('button', { name: label })
    await confirm.click()
    await expect(toastTitle(page, 'error', en.error_something_went_wrong)).toBeVisible()
    await expect(confirm).toBeEnabled()
    await page.unroute('**/api/rpc/admin/moderate')
    await confirm.click()
    await expect(page.getByRole('alertdialog')).toBeHidden()
    await expect(toastTitle(page, 'success', en.admin_saved)).toBeVisible()
  })
}

test('a guestbook administrator can reply once, remove the reply and moderate the original message', async ({
  page,
  member,
  administrator,
}) => {
  const id = createId()
  const body = `Guest question ${id}`
  await db.insert(guestbookMessages).values({ id, body, userId: member.id })
  await page.goto('/guestbook')
  const note = page.getByTestId(`message-${id}`)
  await note.getByRole('button', { name: en.blog_comments_reply, exact: true }).click()
  const answer = `Test answer ${id}`
  await note.getByRole('textbox').fill(answer)
  await note.locator('form').getByRole('button', { name: en.blog_comments_reply, exact: true }).click()
  await expect(toastTitle(page, 'success', en.success_reply_posted)).toBeVisible()
  await expect(note.getByRole('textbox')).toBeHidden()
  await expect(note.getByText(answer, { exact: true })).toBeVisible()
  expect(await db.query.guestbookReplies.findFirst({ where: { messageId: id } })).toMatchObject({
    userId: administrator.id,
    body: answer,
  })
  const duplicate = await page.request.post('/api/rpc/guestbook/reply', { data: { json: { id, body: 'A duplicate' } } })
  expect(duplicate.status()).toBe(409)
  await page.reload()
  await expect(note.getByText(answer, { exact: true })).toBeVisible()
  const remove = note.getByRole('button', { name: en.common_delete, exact: true })
  await expect(remove).toHaveCount(2)
  await remove.last().click()
  const confirm = page.getByRole('alertdialog').getByRole('button', { name: en.common_delete })
  await confirm.click()
  await expect(note.getByText(answer, { exact: true })).toBeHidden()
  await expect(note.getByText(body, { exact: true })).toBeVisible()
  await expect(remove).toHaveCount(1)
  await remove.click()
  await confirm.click()
  await expect(note).toHaveCount(0)
  expect(await db.query.guestbookMessages.findFirst({ where: { id } })).toBeUndefined()
})

test('dashboard totals match stored activity and the feed filter survives reload', async ({ page, member, thread }) => {
  const message = `Message ${member.id}`
  await db.insert(guestbookMessages).values({ userId: member.id, body: message })
  await page.goto('/admin')
  const stats = page.locator('dl').filter({ hasText: en.admin_dashboard_stats_views })
  const [userCount, commentCount] = await Promise.all([db.$count(users), db.$count(comments)])
  await expect(stats.locator('dd').first()).toHaveText(userCount.toLocaleString('en'))
  await expect(stats.locator('dd').nth(1)).toHaveText(commentCount.toLocaleString('en'))
  const feed = page.locator('#recent')
  await expect(feed).toContainText(message)
  await expect(feed).toContainText(thread.reply)
  await feed.getByRole('button', { name: en.admin_dashboard_stats_messages }).click()
  await expect(feed).not.toContainText(thread.reply)
  await page.reload()
  await expect(feed).toContainText(message)
  await expect(feed).not.toContainText(thread.reply)
  await feed.getByRole('button', { name: en.admin_dashboard_stats_comments }).click()
  await expect(feed).toContainText(thread.parent)
  await expect(feed).not.toContainText(message)
})

test('trend controls change the date range, chart mode, series and inspected day', async ({ page }) => {
  await page.goto('/admin')
  const monitor = page.getByRole('region', { name: en.admin_dashboard_trends_title })
  const range = monitor.getByRole('button', { name: new RegExp(en.admin_range) })
  const slider = monitor.getByRole('slider', { name: en.admin_daily })
  await expect(slider).toHaveAttribute('max', '30')
  await range.press('Home')
  await expect(slider).toHaveAttribute('max', '7')
  await range.press('End')
  await expect(slider).toHaveAttribute('max', '90')
  await slider.press('Home')
  await expect(slider).toHaveValue('1')
  const first = await slider.getAttribute('aria-valuetext')
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('2')
  await expect(slider).not.toHaveAttribute('aria-valuetext', first ?? '')
  await monitor.getByRole('button', { name: en.admin_bar }).click()
  await expect(monitor.getByRole('button', { name: en.admin_bar })).toHaveAttribute('aria-pressed', 'true')
  const series = monitor.getByRole('button', { name: en.admin_dashboard_stats_comments })
  await series.click()
  await expect(series).toHaveAttribute('aria-pressed', 'false')
  await series.click()
  await expect(series).toHaveAttribute('aria-pressed', 'true')
})

test('dashboard data recovers after a failed statistics request', async ({ page }) => {
  await rejectRpc(page, 'admin/stats', 'INTERNAL_SERVER_ERROR')
  await page.goto('/admin')
  await expect(page.getByText(en.error_failed_to_fetch_dashboard_data)).toBeVisible({ timeout: 15_000 })
  await page.unroute('**/api/rpc/admin/stats')
  await page.getByRole('button', { name: en.common_retry }).click()
  await expect(page.locator('dl dd').first()).toHaveText(/\d/)
  await expect(page.getByText(en.error_failed_to_fetch_dashboard_data)).toBeHidden()
})
