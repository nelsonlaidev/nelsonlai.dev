import type { Page } from '@playwright/test'

import en from '@messages/en.json' with { type: 'json' }
import { commentNotificationPreferences } from '@nelsonlaidev/db/schema/comments'
import { createId } from '@paralleldrive/cuid2'
import { eq } from 'drizzle-orm'

import { db } from '@/lib/db'

import { TEST_UNIQUE_ID, TEST_USER } from '../fixtures/auth'
import { expect, test } from '../fixtures/comment'
import { activate } from '../utils/interaction'

async function openAccountPanel(page: Page, label: string, touch: boolean) {
  const back = page.getByRole('button', { name: en.common_back, exact: true })
  if (await back.isVisible()) await activate(back, touch)
  await activate(page.getByRole('button', { name: label, exact: true }), touch)
}

test('the account command opens the profile and preserves edits through panel navigation', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/blog')
  const search = page.getByRole('banner').getByRole('button', { name: new RegExp(en.command_search) })
  await activate(search, hasTouch)
  const account = page.getByRole('option', { name: new RegExp(`^${en.common_labels_account} ·`) })
  await activate(account, hasTouch)
  const input = page.getByRole('textbox', { name: en.account_display_name })
  await expect(input).toHaveValue(TEST_USER.name)
  await input.fill('Unsaved reader')
  await openAccountPanel(page, en.account_sessions, hasTouch)
  await expect(page.getByText(en.account_this_device)).toBeVisible()
  await openAccountPanel(page, en.account_profile, hasTouch)
  await expect(input).toHaveValue('Unsaved reader')
  await page.keyboard.press('Escape')
  await expect(input).toBeHidden()
  await expect(page).toHaveURL('/blog')
})

test('the notification switch persists a change made using touch or the keyboard', async ({ page, hasTouch }) => {
  const member = eq(commentNotificationPreferences.userId, TEST_UNIQUE_ID)
  await db.delete(commentNotificationPreferences).where(member)
  try {
    await page.goto('/account/settings')
    const toggle = page.getByRole('switch', { name: en.settings_comment_replies })
    await expect(toggle).toBeChecked()
    await activate(toggle, hasTouch)
    await expect(toggle).not.toBeChecked()
    await expect(toggle).toBeEnabled()
    await page.reload()
    await expect(toggle).not.toBeChecked()
  } finally {
    await db.delete(commentNotificationPreferences).where(member)
  }
})

test('a member can compose, rotate and submit a guestbook message', async ({ page, hasTouch, isolatedSession }) => {
  const text = `Guest ${createId()}`
  await page.goto('/guestbook')
  const editor = page.getByPlaceholder(en.guestbook_placeholder)
  await editor.fill(text)
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(editor).toHaveValue(text)
  await activate(page.getByRole('button', { name: en.guestbook_message_submit }), hasTouch)
  await expect(page.getByTestId('guestbook-messages-list').getByText(text, { exact: true })).toBeVisible()
  await expect(editor).toHaveValue('')
  expect(await db.query.guestbookMessages.findFirst({ where: { body: text } })).toMatchObject({
    userId: isolatedSession.userId,
  })
})

test('canceling comment deletion keeps the thread available for replies', async ({ page, hasTouch, savedComment }) => {
  await page.goto(`/blog/${savedComment.postSlug}?comment=${savedComment.id}`)
  const comment = page.getByTestId(`comment-${savedComment.id}`)
  await activate(comment.getByRole('button', { name: en.blog_comments_open_menu }), hasTouch)
  await activate(page.getByRole('menuitem', { name: en.common_delete }), hasTouch)
  await activate(page.getByRole('alertdialog').getByRole('button', { name: en.common_cancel }), hasTouch)
  await expect(page.getByRole('alertdialog')).toBeHidden()
  await activate(comment.getByRole('button', { name: en.blog_comments_reply, exact: true }), hasTouch)
  const editor = page.getByRole('textbox', { name: en.blog_comments_reply_to_comment })
  await editor.fill('Reply draft')
  await page.setViewportSize({ width: 390, height: 800 })
  await expect(editor).toHaveValue('Reply draft')
  await expect(comment).toContainText('Test comment')
})
