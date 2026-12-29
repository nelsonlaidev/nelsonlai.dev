import type { ListCommentsInputSchema, ListCommentsOutputSchema } from '@nelsonlaidev/api/schema/comments'
import type { Page, Route } from '@playwright/test'
import type * as z from 'zod'

import en from '@messages/en.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }
import { COMMENT_MAX_LENGTH } from '@nelsonlaidev/api/schema/comments'
import { users } from '@nelsonlaidev/db/schema/auth'
import { comments } from '@nelsonlaidev/db/schema/comments'
import { posts } from '@nelsonlaidev/db/schema/posts'
import { createRange } from '@nelsonlaidev/utils'
import { createId } from '@paralleldrive/cuid2'
import { and, eq, inArray, isNotNull, sql } from 'drizzle-orm'

import { db } from '@/lib/db'

import { TEST_UNIQUE_ID } from '../fixtures/auth'
import { expect, test } from '../fixtures/comment'
import {
  COMMENT_DELETE_AND_LIKE_POST_SLUG,
  COMMENT_DELETE_REPLY_POST_SLUG,
  COMMENT_REPLY_POST_SLUG,
  COMMENT_SUBMIT_AND_VIEW_POST_SLUG,
} from '../fixtures/posts'
import { getNumberFlow } from '../utils/number-flow'
import { rejectRpc } from '../utils/rpc'
import { toastTitle } from '../utils/toast'

type CommentListInput = z.infer<typeof ListCommentsInputSchema>
type CommentListOutput = z.infer<typeof ListCommentsOutputSchema>

async function getCount(locator: Parameters<typeof getNumberFlow>[0]) {
  return Number.parseInt((await getNumberFlow(locator)) ?? '', 10)
}

async function submitPendingReply(page: Page, comment: { id: string; postSlug: string }) {
  const pending = Promise.withResolvers<Route>()
  await page.route(
    '**/api/rpc/comments/create',
    (route) => {
      pending.resolve(route)
    },
    { times: 1 },
  )
  await page.goto(`/blog/${comment.postSlug}?comment=${comment.id}`)

  const reply = page
    .getByTestId(`comment-${comment.id}`)
    .getByRole('button', { name: en.blog_comments_reply, exact: true })
  const editor = page.getByRole('textbox', { name: en.blog_comments_reply_to_comment })
  const form = page.locator('[data-replies] form')
  await reply.click()
  await editor.fill('Pending reply')
  await form.getByRole('button', { name: en.blog_comments_reply, exact: true }).click()

  return { reply, editor, form, request: await pending.promise }
}

test.describe('comment page', () => {
  // Comment mutations share article counts across these tests.
  test.describe.configure({ mode: 'default' })

  test.afterEach(async () => {
    const own = eq(comments.userId, TEST_UNIQUE_ID)
    await db.delete(comments).where(and(own, isNotNull(comments.parentId)))
    await db.delete(comments).where(own)
  })

  for (const [code, commentTitle, replyTitle] of [
    ['INTERNAL_SERVER_ERROR', en.error_create_comment_failed, en.error_create_reply_failed],
    ['TOO_MANY_REQUESTS', en.error_too_many_requests, en.error_too_many_requests],
  ] as const) {
    test(`shows an error toast when posting a comment returns ${code}`, async ({ page }) => {
      await rejectRpc(page, 'comments/create', code)
      await page.goto(`/blog/${COMMENT_REPLY_POST_SLUG}`)
      const draft = page.getByRole('textbox', { name: en.blog_comments_placeholder })
      await draft.fill('Keep this draft')
      await page.getByRole('button', { name: en.blog_comments_send_comment, exact: true }).click()
      await expect(toastTitle(page, 'error', commentTitle)).toBeVisible()
      await expect(draft).toHaveValue('Keep this draft')
    })

    test(`shows an error toast when posting a reply returns ${code}`, async ({ page, savedComment }) => {
      await rejectRpc(page, 'comments/create', code)
      await page.goto(`/blog/${savedComment.postSlug}?comment=${savedComment.id}`)
      const comment = page.getByTestId(`comment-${savedComment.id}`)
      await comment.getByRole('button', { name: en.blog_comments_reply, exact: true }).click()
      const draft = page.getByRole('textbox', { name: en.blog_comments_reply_to_comment })
      await draft.fill('Keep this reply')
      await page
        .locator('[data-replies] form')
        .getByRole('button', { name: en.blog_comments_reply, exact: true })
        .click()
      await expect(toastTitle(page, 'error', replyTitle)).toBeVisible()
      await expect(draft).toHaveValue('Keep this reply')
    })
  }

  test('shows an error toast when deleting a comment fails', async ({ page, savedComment }) => {
    await rejectRpc(page, 'comments/delete', 'INTERNAL_SERVER_ERROR')
    await page.goto(`/blog/${savedComment.postSlug}?comment=${savedComment.id}`)
    await page
      .getByTestId(`comment-${savedComment.id}`)
      .getByRole('button', { name: en.blog_comments_open_menu })
      .click()
    await page.getByRole('menuitem', { name: en.common_delete }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: en.common_delete }).click()
    await expect(toastTitle(page, 'error', en.error_delete_comment_failed)).toBeVisible()
  })

  test('whitespace cannot be sent and the editor limits long comments', async ({ page }) => {
    await page.goto(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
    const editor = page.getByRole('textbox', { name: en.blog_comments_placeholder })
    const send = page.getByRole('button', { name: en.blog_comments_send_comment, exact: true })
    await expect(send).toBeDisabled()
    await editor.fill('  \n\t ')
    await expect(send).toBeDisabled()
    await editor.fill('a'.repeat(COMMENT_MAX_LENGTH + 1))
    await expect(editor).toHaveValue('a'.repeat(COMMENT_MAX_LENGTH))
    await expect(send).toBeEnabled()
    await editor.clear()
    await expect(send).toBeDisabled()
  })

  test('editor shortcuts toggle Markdown formatting and preserve undo and redo history', async ({ page }) => {
    await page.goto(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
    const editor = page.getByRole('textbox', { name: en.blog_comments_placeholder })
    await editor.fill('hello')
    await editor.selectText()
    await editor.press('Control+b')
    await expect(editor).toHaveValue('**hello**')
    await editor.press('Control+z')
    await expect(editor).toHaveValue('hello')
    await editor.press('Control+Shift+z')
    await expect(editor).toHaveValue('**hello**')
    await editor.selectText()
    await editor.press('Control+b')
    await expect(editor).toHaveValue('hello')
    await editor.selectText()
    await editor.press('Control+i')
    await expect(editor).toHaveValue('_hello_')
    await editor.selectText()
    await editor.press('Control+s')
    await expect(editor).toHaveValue('~~_hello_~~')
  })

  test('the editor continues numbered and task lists and exits an empty list item', async ({ page }) => {
    await page.goto(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
    const editor = page.getByRole('textbox', { name: en.blog_comments_placeholder })
    await editor.fill('9. First')
    await editor.press('Enter')
    await expect(editor).toHaveValue('9. First\n10. ')
    await editor.press('Enter')
    await expect(editor).toHaveValue('9. First\n')
    await editor.fill('- [x] Done')
    await editor.press('Enter')
    await expect(editor).toHaveValue('- [x] Done\n- [ ] ')
    await editor.fill('first\nsecond')
    await editor.selectText()
    await editor.press('Control+]')
    await expect(editor).toHaveValue('  first\n  second')
    await editor.selectText()
    await editor.press('Control+[')
    await expect(editor).toHaveValue('first\nsecond')
  })

  test('composition suppresses shortcuts and Control+Enter submits one trimmed Markdown comment', async ({ page }) => {
    await page.goto(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
    const editor = page.getByRole('textbox', { name: en.blog_comments_placeholder })
    const text = `測試 ${createId()}`
    await editor.focus()
    await editor.dispatchEvent('compositionstart')
    await editor.fill(`  **${text}**  `)
    await editor.dispatchEvent('keydown', { key: 'Enter', ctrlKey: true, isComposing: true, bubbles: true })
    await editor.dispatchEvent('compositionend', { data: text })
    await expect(editor).toHaveValue(`  **${text}**  `)
    await editor.press('Control+Enter')
    await expect(page.getByText(en.success_comment_posted, { exact: true })).toBeVisible()
    await expect(page.locator('#comments strong').filter({ hasText: text })).toHaveCount(1)
    await expect(editor).toHaveValue('')
    expect(await db.$count(comments, eq(comments.body, `**${text}**`))).toBe(1)
  })

  test('a collapsed reply keeps the draft and Escape discards it', async ({ page, savedComment }) => {
    await page.goto(`/blog/${savedComment.postSlug}?comment=${savedComment.id}`)
    const thread = page.getByTestId(`comment-${savedComment.id}`)
    const reply = thread.getByRole('button', { name: en.blog_comments_reply, exact: true })
    const editor = page.getByRole('textbox', { name: en.blog_comments_reply_to_comment })
    await reply.click()
    await editor.fill('Unsent answer')
    await reply.click()
    await expect(editor).toBeHidden()
    await reply.click()
    await expect(editor).toHaveValue('Unsent answer')
    await editor.press('Escape')
    await expect(editor).toBeHidden()
    await expect(reply).toBeFocused()
    await reply.click()
    await expect(editor).toHaveValue('')
    await expect(
      page.locator('[data-replies] form').getByRole('button', { name: en.blog_comments_reply, exact: true }),
    ).toBeDisabled()
  })

  test('reopening a pending reply prevents a second submission', async ({ page, savedComment }) => {
    const { reply, editor, form, request } = await submitPendingReply(page, savedComment)
    await reply.click()
    await reply.click()

    await expect(editor).toHaveValue('Pending reply')
    await expect(editor).toBeDisabled()
    await expect(form.locator('button[type=submit]')).toBeDisabled()
    await form.evaluate((element: HTMLFormElement) => {
      element.requestSubmit()
    })
    await request.continue()

    await expect(toastTitle(page, 'success', en.success_reply_posted)).toBeVisible()
    await expect(editor).toBeHidden()
    expect(await db.$count(comments, eq(comments.parentId, savedComment.id))).toBe(1)
    await reply.click()
    await expect(editor).toHaveValue('')
  })

  test('a pending reply preserves the next draft and its focus on success', async ({ page, savedComment }) => {
    const otherId = createId()
    await db.insert(comments).values({
      id: otherId,
      postSlug: savedComment.postSlug,
      parentId: savedComment.id,
      userId: TEST_UNIQUE_ID,
      body: 'Another reply',
    })
    const { editor, request } = await submitPendingReply(page, savedComment)
    await page
      .getByTestId(`comment-${otherId}`)
      .getByRole('button', { name: en.blog_comments_reply, exact: true })
      .click()
    await editor.fill('For the other recipient')
    await request.continue()

    await expect(toastTitle(page, 'success', en.success_reply_posted)).toBeVisible()
    await expect(editor).toHaveValue('For the other recipient')
    await expect(editor).toBeFocused()
  })

  test('a reopened pending reply keeps its draft and allows retry after failure', async ({ page, savedComment }) => {
    const { reply, editor, form, request } = await submitPendingReply(page, savedComment)
    await reply.click()
    await reply.click()
    await expect(form).toHaveAttribute('aria-busy', 'true')
    await request.abort()

    await expect(toastTitle(page, 'error', en.error_create_reply_failed)).toBeVisible()
    await expect(editor).toBeEditable()
    await expect(editor).toHaveValue('Pending reply')
    await form.getByRole('button', { name: en.blog_comments_reply, exact: true }).click()
    await expect(toastTitle(page, 'success', en.success_reply_posted)).toBeVisible()
    await expect(page.locator('#comments').getByText('Pending reply', { exact: true })).toBeVisible()
  })

  test('submits a comment', async ({ page }) => {
    const commentText = `comment-${createId()}`

    await page.goto(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)

    const initialCommentCount = await getCount(page.getByTestId('comment-count'))

    await page.getByRole('textbox', { name: en.blog_comments_placeholder }).fill(commentText)
    await page.getByRole('button', { name: en.blog_comments_send_comment, exact: true }).click()

    await expect(page.locator('#comments').getByText(commentText)).toBeVisible()
    await expect(page.getByText(en.success_comment_posted, { exact: true })).toContainText(en.success_comment_posted)

    expect(await getCount(page.getByTestId('comment-count'))).toBe(initialCommentCount + 1)
  })

  test('deletes a comment', async ({ page }) => {
    const commentId = createId()

    await db.insert(comments).values({
      id: commentId,
      body: 'Test Comment',
      postSlug: COMMENT_DELETE_AND_LIKE_POST_SLUG,
      userId: TEST_UNIQUE_ID,
    })

    await page.goto(`/blog/${COMMENT_DELETE_AND_LIKE_POST_SLUG}`)

    const commentBlock = page.getByTestId(`comment-${commentId}`)
    await expect(commentBlock).toBeVisible()
    const commentCountWithInsertedComment = await getCount(page.getByTestId('comment-count'))
    await commentBlock.getByRole('button', { name: en.blog_comments_open_menu, exact: true }).click()

    await page.getByRole('menuitem', { name: en.common_delete, exact: true }).click()

    const deleteDialog = page.getByRole('alertdialog')
    await expect(deleteDialog).toBeVisible()
    await deleteDialog.getByRole('button', { name: en.common_delete, exact: true }).click()

    await expect(commentBlock).toBeHidden()
    await expect(page.getByText(en.success_comment_deleted, { exact: true })).toContainText(en.success_comment_deleted)

    expect(await getCount(page.getByTestId('comment-count'))).toBe(commentCountWithInsertedComment - 1)
  })

  test('replies to a comment', async ({ page }) => {
    const parentId = createId()
    const replyText = `reply-${createId()}`

    await db.insert(comments).values({
      id: parentId,
      body: 'Parent Comment',
      postSlug: COMMENT_REPLY_POST_SLUG,
      userId: TEST_UNIQUE_ID,
    })

    await page.goto(`/blog/${COMMENT_REPLY_POST_SLUG}`)

    const parentCommentBlock = page.getByTestId(`comment-${parentId}`)
    const commentCountBeforeReply = await getCount(page.getByTestId('comment-count'))

    await parentCommentBlock.getByRole('button', { name: en.blog_comments_reply, exact: true }).click()

    await page.getByRole('textbox', { name: en.blog_comments_reply_to_comment }).fill(replyText)
    await page.locator('[data-replies] form').getByRole('button', { name: en.blog_comments_reply, exact: true }).click()
    await expect(page.getByText(en.success_reply_posted, { exact: true })).toContainText(en.success_reply_posted)

    await expect(page.locator('#comments').getByText(replyText)).toBeVisible()

    expect(await getCount(page.getByTestId('comment-count'))).toBe(commentCountBeforeReply + 1)
  })

  test('deletes a reply', async ({ page }) => {
    const parentId = createId()
    const replyId = createId()

    await db.insert(comments).values({
      id: parentId,
      body: 'Parent Comment',
      postSlug: COMMENT_DELETE_REPLY_POST_SLUG,
      userId: TEST_UNIQUE_ID,
    })

    await db.insert(comments).values({
      id: replyId,
      body: 'Reply comment',
      postSlug: COMMENT_DELETE_REPLY_POST_SLUG,
      userId: TEST_UNIQUE_ID,
      parentId,
    })

    await page.goto(`/blog/${COMMENT_DELETE_REPLY_POST_SLUG}`)

    const parentCommentBlock = page.getByTestId(`comment-${parentId}`)
    await expect(parentCommentBlock).toBeVisible()
    const commentCountWithInsertedReply = await getCount(page.getByTestId('comment-count'))

    const replyCommentBlock = page.getByTestId(`comment-${replyId}`)
    await expect(replyCommentBlock).toBeVisible()
    await replyCommentBlock.getByRole('button', { name: en.blog_comments_open_menu, exact: true }).click()

    await page.getByRole('menuitem', { name: en.common_delete, exact: true }).click()

    const deleteDialog = page.getByRole('alertdialog')
    await expect(deleteDialog).toBeVisible()
    await deleteDialog.getByRole('button', { name: en.common_delete, exact: true }).click()

    await expect(replyCommentBlock).toBeHidden()
    await expect(page.getByText(en.success_comment_deleted, { exact: true })).toContainText(en.success_comment_deleted)

    expect(await getCount(page.getByTestId('comment-count'))).toBe(commentCountWithInsertedReply - 1)
  })

  for (const type of ['comment', 'reply'] as const) {
    test(`cancels deleting a ${type}`, async ({ page }) => {
      const commentIds = { comment: createId(), reply: createId() }
      const parentId = commentIds.comment
      const commentId = commentIds[type]
      const commentText = `cancel-delete-${commentId}`

      await db.insert(comments).values({
        id: parentId,
        body: `cancel-delete-${parentId}`,
        postSlug: COMMENT_DELETE_AND_LIKE_POST_SLUG,
        userId: TEST_UNIQUE_ID,
      })
      await db.insert(comments).values({
        id: commentIds.reply,
        body: `cancel-delete-${commentIds.reply}`,
        postSlug: COMMENT_DELETE_AND_LIKE_POST_SLUG,
        userId: TEST_UNIQUE_ID,
        parentId,
      })

      await page.goto(`/blog/${COMMENT_DELETE_AND_LIKE_POST_SLUG}?comment=${parentId}`)

      const commentBlock = page.getByTestId(`comment-${commentId}`)
      await expect(commentBlock.getByText(commentText, { exact: true })).toBeVisible()
      const initialCommentCount = await getCount(page.getByTestId('comment-count'))

      await commentBlock.getByRole('button', { name: en.blog_comments_open_menu, exact: true }).click()
      await page.getByRole('menuitem', { name: en.common_delete, exact: true }).click()

      const deleteDialog = page.getByRole('alertdialog')
      await expect(deleteDialog).toBeVisible()
      await deleteDialog.getByRole('button', { name: en.common_cancel, exact: true }).click()

      await expect(deleteDialog).toBeHidden()
      await expect(commentBlock.getByText(commentText, { exact: true })).toBeVisible()
      await expect(page.getByText(en.success_comment_deleted, { exact: true })).toBeHidden()
      expect(await getCount(page.getByTestId('comment-count'))).toBe(initialCommentCount)

      await page.reload()

      await expect(commentBlock.getByText(commentText, { exact: true })).toBeVisible()
      expect(await getCount(page.getByTestId('comment-count'))).toBe(initialCommentCount)
    })
  }

  test("cannot delete another user's comment through the menu or API", async ({ page }) => {
    const otherUserId = createId()
    const commentId = createId()
    const commentText = `other-user-comment-${commentId}`

    await db.insert(users).values({
      id: otherUserId,
      name: 'Other Test User',
      email: `${otherUserId}@example.com`,
      emailVerified: false,
    })

    try {
      await db.insert(comments).values({
        id: commentId,
        body: commentText,
        postSlug: COMMENT_DELETE_AND_LIKE_POST_SLUG,
        userId: otherUserId,
      })

      const sessionResponse = await page.request.get('/api/auth/get-session')
      await expect(sessionResponse).toBeOK()
      expect(await sessionResponse.json()).toMatchObject({ user: { id: TEST_UNIQUE_ID } })

      await page.goto(`/blog/${COMMENT_DELETE_AND_LIKE_POST_SLUG}?comment=${commentId}`)

      const commentBlock = page.getByTestId(`comment-${commentId}`)
      await expect(commentBlock.getByText(commentText, { exact: true })).toBeVisible()
      const initialCommentCount = await getCount(page.getByTestId('comment-count'))

      await commentBlock.getByRole('button', { name: en.blog_comments_open_menu, exact: true }).click()
      await expect(page.getByRole('menuitem', { name: en.blog_comments_copy_link })).toBeVisible()
      await expect(page.getByRole('menuitem', { name: en.common_delete, exact: true })).toBeHidden()

      const deleteResponse = await page.request.post('/api/rpc/comments/delete', {
        data: { json: { id: commentId } },
      })

      expect(deleteResponse.status()).toBe(403)
      expect(await deleteResponse.json()).toMatchObject({ json: { code: 'FORBIDDEN' } })

      await db.delete(users).where(eq(users.id, otherUserId))
      await page.reload()
      await expect(commentBlock.getByText(en.common_labels_deleted_user, { exact: true })).toBeVisible()

      await expect(commentBlock.getByText(commentText, { exact: true })).toBeVisible()
      expect(await getCount(page.getByTestId('comment-count'))).toBe(initialCommentCount)
    } finally {
      await db.delete(comments).where(eq(comments.id, commentId))
      await db.delete(users).where(eq(users.id, otherUserId))
    }
  })

  test('preserves replies when their parent comment is deleted', async ({ page }) => {
    const parentId = createId()
    const replyId = createId()
    const parentText = `parent-${parentId}`
    const replyText = `reply-${replyId}`

    await db.insert(comments).values({
      id: parentId,
      body: parentText,
      postSlug: COMMENT_DELETE_AND_LIKE_POST_SLUG,
      userId: TEST_UNIQUE_ID,
    })
    await db.insert(comments).values({
      id: replyId,
      body: replyText,
      postSlug: COMMENT_DELETE_AND_LIKE_POST_SLUG,
      userId: TEST_UNIQUE_ID,
      parentId,
    })

    await page.goto(`/blog/${COMMENT_DELETE_AND_LIKE_POST_SLUG}?comment=${parentId}`)

    const parentBlock = page.getByTestId(`comment-${parentId}`)
    const replyBlock = page.getByTestId(`comment-${replyId}`)
    await expect(parentBlock.getByText(parentText, { exact: true })).toBeVisible()
    await expect(replyBlock.getByText(replyText, { exact: true })).toBeVisible()
    const initialCommentCount = await getCount(page.getByTestId('comment-count'))

    await parentBlock.getByRole('button', { name: en.blog_comments_open_menu, exact: true }).click()
    await page.getByRole('menuitem', { name: en.common_delete, exact: true }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: en.common_delete, exact: true }).click()

    await expect(page.getByText(en.success_comment_deleted, { exact: true })).toContainText(en.success_comment_deleted)
    await expect(parentBlock.getByText(en.blog_comments_this_comment_has_been_deleted, { exact: true })).toBeVisible()
    await expect(parentBlock.getByText(parentText, { exact: true })).toBeHidden()
    await expect(parentBlock.getByText(en.common_labels_deleted_user, { exact: true })).toBeVisible()
    await expect(replyBlock.getByText(replyText, { exact: true })).toBeVisible()
    expect(await getCount(page.getByTestId('comment-count'))).toBe(initialCommentCount - 1)

    await page.reload()

    await expect(parentBlock.getByText(en.blog_comments_this_comment_has_been_deleted, { exact: true })).toBeVisible()
    await expect(parentBlock.getByText(parentText, { exact: true })).toBeHidden()
    await expect(parentBlock.getByText(en.common_labels_deleted_user, { exact: true })).toBeVisible()
    await expect(replyBlock.getByText(replyText, { exact: true })).toBeVisible()
    await parentBlock.getByRole('button', { name: en.blog_comments_open_menu, exact: true }).click()
    await expect(page.getByRole('menuitem', { name: en.blog_comments_copy_link })).toBeVisible()
    await expect(page.getByRole('menuitem', { name: en.common_delete, exact: true })).toBeHidden()
  })

  test('removes a deleted parent when its last reply is deleted', async ({ page }) => {
    const parentId = createId()
    const replyId = createId()

    await db.insert(comments).values({
      id: parentId,
      body: '',
      postSlug: COMMENT_DELETE_AND_LIKE_POST_SLUG,
      userId: TEST_UNIQUE_ID,
      isDeleted: true,
    })
    await db.insert(comments).values({
      id: replyId,
      body: 'Last Reply',
      postSlug: COMMENT_DELETE_AND_LIKE_POST_SLUG,
      userId: TEST_UNIQUE_ID,
      parentId,
    })

    await page.goto(`/blog/${COMMENT_DELETE_AND_LIKE_POST_SLUG}?comment=${parentId}`)

    const parentBlock = page.getByTestId(`comment-${parentId}`)
    const replyBlock = page.getByTestId(`comment-${replyId}`)
    await expect(parentBlock.getByText(en.blog_comments_this_comment_has_been_deleted, { exact: true })).toBeVisible()
    await expect(replyBlock).toBeVisible()
    const initialCommentCount = await getCount(page.getByTestId('comment-count'))

    await replyBlock.getByRole('button', { name: en.blog_comments_open_menu, exact: true }).click()
    await page.getByRole('menuitem', { name: en.common_delete, exact: true }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: en.common_delete, exact: true }).click()

    await expect(page.getByText(en.success_comment_deleted, { exact: true })).toContainText(en.success_comment_deleted)
    await expect(parentBlock).toBeHidden()
    await expect(replyBlock).toBeHidden()
    expect(await getCount(page.getByTestId('comment-count'))).toBe(initialCommentCount - 1)

    const commentsResponse = page.waitForResponse(
      (response) => response.url().includes('/api/rpc/comments/list') && response.ok(),
    )
    await page.reload()
    await commentsResponse

    await expect(page.locator('#comments')).toBeVisible()
    await expect(parentBlock).toBeHidden()
    await expect(replyBlock).toBeHidden()
    expect(await getCount(page.getByTestId('comment-count'))).toBe(initialCommentCount - 1)
  })

  test.describe('voting', () => {
    let parentId: string
    let replyId: string

    test.beforeEach(async () => {
      parentId = createId()
      replyId = createId()

      await db.insert(comments).values({
        id: parentId,
        body: 'Vote parent',
        postSlug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG,
        userId: TEST_UNIQUE_ID,
      })
      await db.insert(comments).values({
        id: replyId,
        parentId,
        body: 'Vote reply',
        postSlug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG,
        userId: TEST_UNIQUE_ID,
      })
    })

    test.afterEach(async () => {
      await db.delete(comments).where(eq(comments.id, replyId))
      await db.delete(comments).where(eq(comments.id, parentId))
    })

    for (const type of ['comment', 'reply'] as const) {
      test(`persists adding and removing a heart on a ${type}`, async ({ page }) => {
        const id = { comment: parentId, reply: replyId }[type]
        await page.goto(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}?comment=${parentId}`)

        const comment = page.getByTestId(`comment-${id}`)
        const like = comment.getByRole('button', { name: en.common_like, exact: true })
        const rejected = await page.request.post('/api/rpc/comments/vote', { data: { json: { id, isLike: false } } })
        expect(rejected.status()).toBe(400)

        // Each transition depends on the vote saved by the previous step.
        // oxlint-disable no-await-in-loop
        for (const liked of [true, null]) {
          const saved = page.waitForResponse(
            (response) => response.url().includes('/api/rpc/comments/vote') && response.ok(),
          )
          await like.click()
          await saved

          await expect(like).toHaveAttribute('aria-pressed', String(liked === true))
          await expect(like.locator('number-flow-react')).toHaveCount(Number(liked))

          const vote = await db.query.commentVotes.findFirst({
            where: { commentId: id, userId: TEST_UNIQUE_ID },
          })
          expect(vote?.isLike ?? null).toBe(liked)

          await page.reload()

          await expect(like).toHaveAttribute('aria-pressed', String(liked === true))
          await expect(like.locator('number-flow-react')).toHaveCount(Number(liked))
        }
        // oxlint-enable no-await-in-loop
      })

      test(`rolls back an optimistic vote on a ${type} when saving fails`, async ({ page }) => {
        const id = { comment: parentId, reply: replyId }[type]
        await page.goto(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}?comment=${parentId}`)
        const like = page.getByTestId(`comment-${id}`).getByRole('button', { name: en.common_like, exact: true })
        const pending = Promise.withResolvers<boolean>()
        const failed = page.waitForResponse(
          (response) => response.url().includes('/api/rpc/comments/vote') && response.status() === 500,
        )

        await page.route('**/api/rpc/comments/vote', async (route) => {
          await pending.promise
          await route.fulfill({
            status: 500,
            json: { json: { defined: false, code: 'INTERNAL_SERVER_ERROR', status: 500, message: 'Vote failed' } },
          })
        })

        try {
          await like.click()
          await expect(like).toHaveAttribute('aria-pressed', 'true')
          await expect(like).toHaveAccessibleDescription(`${en.admin_dashboard_stats_likes} 1`)
        } finally {
          pending.resolve(true)
        }

        await failed
        await expect(toastTitle(page, 'error', en.error_something_went_wrong)).toBeVisible()
        await expect(like).toHaveAttribute('aria-pressed', 'false')
        await expect(like.locator('number-flow-react')).toHaveCount(0)
        expect(
          await db.query.commentVotes.findFirst({ where: { commentId: id, userId: TEST_UNIQUE_ID } }),
        ).toBeUndefined()

        await page.reload()
        await expect(like).toHaveAttribute('aria-pressed', 'false')
        await expect(like.locator('number-flow-react')).toHaveCount(0)
      })
    }
  })

  test('withdrawn posts hide discussions and reject votes but allow owner deletion', async ({ page }) => {
    const id = createId()
    const slug = `withdrawn-${id}`
    await db.insert(posts).values({ slug })
    try {
      await db.insert(comments).values({ id, userId: TEST_UNIQUE_ID, body: 'Retained', postSlug: slug })
      const responses = await Promise.all([
        page.request.post('/api/rpc/comments/list', { data: { json: { slug } } }),
        page.request.post('/api/rpc/comments/counts', { data: { json: { slug } } }),
        page.request.post('/api/rpc/comments/vote', { data: { json: { id, isLike: true } } }),
      ])
      expect(responses.map((response) => response.status())).toEqual([404, 404, 404])
      expect(await db.query.comments.findFirst({ where: { id } })).toMatchObject({ body: 'Retained' })
      await expect(page.request.post('/api/rpc/comments/delete', { data: { json: { id } } })).resolves.toBeOK()
    } finally {
      await db.delete(posts).where(eq(posts.slug, slug))
    }
  })

  test('prunes deleted ancestors only after the final reference disappears', async ({ page, savedComment }) => {
    const { id: parentId, postSlug } = savedComment
    const ids = [createId(), createId(), createId()]
    await db.insert(comments).values(
      ids.map((id, index) => ({
        id,
        userId: TEST_UNIQUE_ID,
        postSlug,
        parentId,
        replyToId: ids[index - 1] ?? parentId,
        body: 'Reply',
      })),
    )
    // Deletion order determines which placeholders are still needed.
    // oxlint-disable no-await-in-loop
    for (const id of [parentId, ...ids]) {
      const response = await page.request.post('/api/rpc/comments/delete', { data: { json: { id } } })
      await expect(response).toBeOK()
      const remaining = await db
        .select()
        .from(comments)
        .where(inArray(comments.id, [parentId, ...ids]))
      expect(remaining).toHaveLength(id === ids.at(-1) ? 0 : 4)
    }
    // oxlint-enable no-await-in-loop
  })

  test.describe('pagination boundaries', () => {
    for (const sort of ['newest', 'oldest'] as const) {
      for (const { count, highlighted, limit } of [
        { count: 0, highlighted: false, limit: 10 },
        { count: 9, highlighted: false, limit: 10 },
        { count: 10, highlighted: false, limit: 10 },
        { count: 11, highlighted: false, limit: 10 },
        { count: 0, highlighted: true, limit: 1 },
        { count: 2, highlighted: true, limit: 1 },
        { count: 9, highlighted: true, limit: 10 },
        { count: 10, highlighted: true, limit: 10 },
        { count: 11, highlighted: true, limit: 10 },
      ]) {
        test.describe(`${count} ordinary comments in ${sort} order with highlighted=${highlighted} and limit=${limit}`, () => {
          const slug = COMMENT_REPLY_POST_SLUG
          let input: CommentListInput
          let expectedPages: Array<{
            ids: string[]
            nextCursor: CommentListOutput['nextCursor']
          }>

          test.beforeEach(async () => {
            const prefix = createId()
            const createdAt = new Date('2040-01-01T00:00:00.123Z')
            const ordinary = createRange(count).map((index) => ({
              id: `${prefix}-${String(index).padStart(2, '0')}`,
              body: `Pagination comment ${index}`,
              postSlug: slug,
              userId: TEST_UNIQUE_ID,
              createdAt,
            }))

            const highlightedComment = highlighted
              ? {
                  id: `${prefix}-highlighted`,
                  body: 'Highlighted pagination comment',
                  postSlug: slug,
                  userId: TEST_UNIQUE_ID,
                  createdAt: new Date('2039-01-01T00:00:00.000Z'),
                }
              : undefined
            const records = highlightedComment ? [...ordinary, highlightedComment] : ordinary

            const ordered = sort === 'newest' ? ordinary.toReversed() : ordinary
            const expected = highlightedComment ? [highlightedComment, ...ordered] : ordered

            input = { slug, sort, limit, highlightedCommentId: highlightedComment?.id }
            expectedPages = []

            for (let offset = 0; offset < Math.max(1, expected.length); offset += limit) {
              const visible = expected.slice(offset, offset + limit)
              const last = visible.at(-1)
              expectedPages.push({
                ids: visible.map(({ id }) => id),
                nextCursor:
                  offset + limit < expected.length && last
                    ? { createdAt: last.createdAt.toISOString(), id: last.id }
                    : undefined,
              })
            }

            if (records.length > 0) await db.insert(comments).values(records)
          })

          test('returns each page once and omits the cursor on the final page', async ({ request }) => {
            let cursor: CommentListInput['cursor']

            // Each request must use the cursor returned by the previous page.
            // oxlint-disable no-await-in-loop
            for (const expected of expectedPages) {
              const response = await request.post('/api/rpc/comments/list', { data: { json: { ...input, cursor } } })
              await expect(response).toBeOK()

              const body = (await response.json()) as {
                json: CommentListOutput
              }

              expect(body.json.comments).toMatchObject(expected.ids.map((id) => ({ id })))
              expect(body.json.comments).toHaveLength(expected.ids.length)
              expect(body.json.nextCursor).toEqual(expected.nextCursor)

              cursor = body.json.nextCursor
            }
            // oxlint-enable no-await-in-loop
          })
        })
      }
    }
  })

  test.describe('pagination and sorting', () => {
    let prefix: string
    let parentId: string
    let records: Array<
      typeof comments.$inferInsert & {
        id: string
      }
    >

    test.beforeEach(async () => {
      prefix = `pagination-${createId()}`
      parentId = createId()

      await db.insert(comments).values({
        id: parentId,
        body: 'Pagination parent',
        postSlug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG,
        userId: TEST_UNIQUE_ID,
      })

      records = ['comment', 'reply'].flatMap((type) =>
        createRange(23).map((index) => ({
          // Reverse timestamp groups relative to IDs so ordering cannot rely on the ID alone.
          id: `${prefix}-${type}-${String((7 - Math.floor(index / 3)) * 3 + (index % 3)).padStart(2, '0')}`,
          body: `${prefix} ${type} ${index}`,
          postSlug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG,
          userId: TEST_UNIQUE_ID,
          parentId: type === 'reply' ? parentId : null,
        })),
      )

      await db.insert(comments).values(
        records.map((record, index) => ({
          ...record,
          // Let PostgreSQL round SQL inputs so the fixture exercises the stored column precision.
          createdAt: sql`'2040-01-01T00:00:00.123456Z'::timestamptz + ${Math.floor((index % 23) / 3)} * interval '1 millisecond'`,
        })),
      )
    })

    test.afterEach(async () => {
      await db.delete(comments).where(
        inArray(
          comments.id,
          records.map(({ id }) => id),
        ),
      )
      await db.delete(comments).where(eq(comments.id, parentId))
    })

    test('paginates both API orders and shows top-level comments newest first at millisecond precision', async ({
      page,
    }) => {
      const commentRecords = records.filter(({ parentId }) => parentId === null)
      await Promise.all(
        (['newest', 'oldest'] as const).map(async (sort) => {
          const boundary = {
            newest: {
              cursorId: commentRecords[9]?.id,
              nextId: commentRecords[8]?.id,
              createdAt: '2040-01-01T00:00:00.125Z',
            },
            oldest: {
              cursorId: commentRecords[11]?.id,
              nextId: commentRecords[12]?.id,
              createdAt: '2040-01-01T00:00:00.127Z',
            },
          }[sort]

          const response = await page.request.post('/api/rpc/comments/list', {
            data: {
              json: {
                slug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG,
                sort,

                limit: 1,
                cursor: { createdAt: '2040-01-01T00:00:00.126Z', id: boundary.cursorId },
              },
            },
          })

          await expect(response).toBeOK()
          expect(await response.json()).toMatchObject({
            json: {
              comments: [{ id: boundary.nextId }],
              nextCursor: { createdAt: boundary.createdAt, id: boundary.nextId },
            },
          })

          const all = await page.request.post('/api/rpc/comments/list', {
            data: { json: { slug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG, sort, limit: 50 } },
          })
          await expect(all).toBeOK()
          const { json } = (await all.json()) as { json: CommentListOutput }
          const ordered = { oldest: commentRecords, newest: commentRecords.toReversed() }[sort]
          expect(json.comments.filter(({ id }) => id.startsWith(prefix)).map(({ id }) => id)).toEqual(
            ordered.map(({ id }) => id),
          )
        }),
      )

      await page.goto(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
      const loaded = page.getByTestId(new RegExp(`^comment-${prefix}-comment-`))
      const expected = records.filter(({ parentId }) => parentId === null).map(({ id }) => `comment-${id}`)

      await expect(async () => {
        await page
          .locator('#comments')
          .getByTestId(/^comment-/)
          .last()
          .scrollIntoViewIfNeeded()
        await page.mouse.wheel(0, 1000)

        expect(
          await loaded.evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid'))),
        ).toEqual(expected.toReversed())
      }).toPass({ timeout: 15_000 })
    })

    test('loads every reply once in oldest order after timestamps are rounded to milliseconds', async ({ page }) => {
      const replyRecords = records.filter((record) => record.parentId === parentId)
      const response = await page.request.post('/api/rpc/comments/list', {
        data: {
          json: {
            slug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG,
            sort: 'oldest',

            parentId,
            limit: 1,
            cursor: { createdAt: '2040-01-01T00:00:00.123Z', id: replyRecords[0]?.id },
          },
        },
      })

      await expect(response).toBeOK()
      expect(await response.json()).toMatchObject({
        json: {
          comments: [{ id: replyRecords[1]?.id }],
          nextCursor: { createdAt: '2040-01-01T00:00:00.123Z', id: replyRecords[1]?.id },
        },
      })

      await page.goto(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}?comment=${parentId}`)
      const loaded = page.getByTestId(new RegExp(`^comment-${prefix}-reply-`))
      await expect(loaded).toHaveCount(10)
      const expected = records.filter((record) => record.parentId === parentId).map(({ id }) => `comment-${id}`)

      await expect(async () => {
        await loaded.last().scrollIntoViewIfNeeded()
        await page.mouse.wheel(0, 1000)

        expect(
          await loaded.evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid'))),
        ).toEqual(expected)
      }).toPass({ timeout: 15_000 })
    })
  })

  test.describe('comment links', () => {
    test.use({ clipboard: 'granted' })

    for (const { locale, prefix, messages } of [
      { locale: 'en', prefix: '', messages: en },
      { locale: 'zh-TW', prefix: '/zh-TW', messages: zhTW },
    ]) {
      for (const type of ['comment', 'reply'] as const) {
        test(`opens a copied ${type} link in ${locale} in a fresh browser context`, async ({
          page,
          browser,
          baseURL,
          extraHTTPHeaders,
        }) => {
          const parentId = createId()
          const replyId = createId()
          const id = { comment: parentId, reply: replyId }[type]

          await db.insert(comments).values({
            id: parentId,
            body: `Link parent ${parentId}`,
            postSlug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG,
            userId: TEST_UNIQUE_ID,
          })
          await db.insert(comments).values({
            id: replyId,
            parentId,
            body: `Link reply ${replyId}`,
            postSlug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG,
            userId: TEST_UNIQUE_ID,
          })

          const fresh = await browser.newContext({
            baseURL,
            extraHTTPHeaders,
            storageState: { cookies: [], origins: [] },
          })

          try {
            await page.goto(`${prefix}/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}?comment=${parentId}`)
            await page
              .getByTestId(`comment-${id}`)
              .getByRole('button', { name: messages.blog_comments_open_menu, exact: true })
              .click()
            await page.getByRole('menuitem', { name: messages.blog_comments_copy_link, exact: true }).click()

            await expect(page.getByText(messages.success_link_copied, { exact: true })).toBeVisible()

            const copied = await page.evaluate(async () => navigator.clipboard.readText())
            const query = { comment: `comment=${parentId}`, reply: `comment=${parentId}&reply=${replyId}` }[type]
            expect(copied).toBe(`${baseURL}${prefix}/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}?${query}`)

            const target = await fresh.newPage()
            await target.goto(copied)

            await expect(target.locator('html')).toHaveAttribute('lang', locale)
            const highlight = target.getByTestId(`highlighted-comment-${id}`)
            await expect(highlight).toBeVisible()
            await expect(highlight).toHaveText(messages.blog_comments_highlighted_comment)
            await expect(target.getByTestId(`comment-${id}`)).toBeInViewport()
            await expect(target.getByTestId(`comment-${parentId}`)).toBeVisible()
            await expect(target.getByText(`Link reply ${replyId}`, { exact: true })).toBeVisible()
          } finally {
            await fresh.close()
            await db.delete(comments).where(eq(comments.id, replyId))
            await db.delete(comments).where(eq(comments.id, parentId))
          }
        })
      }
    }
  })
})
