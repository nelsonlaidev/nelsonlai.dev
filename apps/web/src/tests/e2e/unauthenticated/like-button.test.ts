import type { PostLikesSchema } from '@nelsonlaidev/api/schema/posts'
import type * as z from 'zod'

import en from '@messages/en.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }
import { getAnonymousKey } from '@nelsonlaidev/api/lib/anonymous-key'
import { postLikes, posts } from '@nelsonlaidev/db/schema/posts'
import { and, eq, sql } from 'drizzle-orm'

import { db } from '@/lib/db'

import { COMMENT_DELETE_AND_LIKE_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'
import { rejectRpc } from '../utils/rpc'
import { toastTitle } from '../utils/toast'

type LikeCountOutput = z.infer<typeof PostLikesSchema>

test.describe('like button', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`/blog/${COMMENT_DELETE_AND_LIKE_POST_SLUG}`)
  })

  test.afterEach(async ({ extraHTTPHeaders }) => {
    const anonKey = getAnonymousKey(new Headers(extraHTTPHeaders))

    await db.transaction(async (tx) => {
      const [removed] = await tx
        .delete(postLikes)
        .where(and(eq(postLikes.postSlug, COMMENT_DELETE_AND_LIKE_POST_SLUG), eq(postLikes.anonKey, anonKey)))
        .returning({ count: postLikes.likeCount })

      if (removed) {
        await tx
          .update(posts)
          .set({ likes: sql`${posts.likes} - ${removed.count}` })
          .where(eq(posts.slug, COMMENT_DELETE_AND_LIKE_POST_SLUG))
      }
    })
  })

  for (const [code, title] of [
    ['BAD_REQUEST', en.error_like_limit_reached],
    ['INTERNAL_SERVER_ERROR', en.error_something_went_wrong],
  ] as const) {
    test(`shows an error toast when saving a like returns ${code}`, async ({ page }) => {
      await rejectRpc(page, 'posts/like', code)
      await page.getByRole('button', { name: en.blog_like_this_post, exact: true }).click()
      await expect(toastTitle(page, 'error', title)).toBeVisible()
    })
  }

  test('the same visitor shares the like limit across tabs and locales', async ({ page, context }) => {
    const button = page.getByRole('button', { name: en.blog_like_this_post, exact: true })
    const saved = page.waitForResponse('**/api/rpc/posts/like')
    await button.click()
    const response = await saved
    expect(response.ok()).toBe(true)

    const other = await context.newPage()
    await other.goto(`/zh-TW/blog/${COMMENT_DELETE_AND_LIKE_POST_SLUG}`)
    const localized = other.getByRole('button', { name: zhTW.blog_like_this_post, exact: true })
    await expect(localized).toHaveAccessibleDescription('1 / 3')
    const limited = other.waitForResponse(async (response) => {
      if (!response.url().endsWith('/api/rpc/posts/like') || !response.ok()) return false
      const result = (await response.json()) as { json: LikeCountOutput }
      return result.json.currentUserLikes === 3
    })
    await localized.click()
    await localized.click()
    await limited

    await page.reload()
    await expect(page).toHaveURL(`/zh-TW/blog/${COMMENT_DELETE_AND_LIKE_POST_SLUG}`)
    const reloaded = page.getByRole('button', { name: zhTW.blog_like_this_post, exact: true })
    await expect(reloaded).toHaveAccessibleDescription('3 / 3')
    await expect(reloaded).toBeDisabled()
  })

  test('persists three likes and rejects a fourth after reloading', async ({ page, extraHTTPHeaders }) => {
    const likeButton = page.getByRole('button', { name: en.blog_like_this_post, exact: true })
    await expect(likeButton).toBeEnabled()
    await expect(likeButton).toHaveAccessibleDescription('0 / 3')
    const initial = await db.query.posts.findFirst({ where: { slug: COMMENT_DELETE_AND_LIKE_POST_SLUG } })

    const saved = page.waitForResponse(async (response) => {
      if (!response.url().includes('/api/rpc/posts/like') || !response.ok()) return false

      const body = (await response.json()) as {
        json: LikeCountOutput
      }
      return body.json.currentUserLikes === 3
    })

    await likeButton.click()
    await expect(likeButton).toHaveAccessibleDescription('1 / 3')

    await likeButton.click()
    await likeButton.click()

    await expect(likeButton).toHaveAccessibleDescription('3 / 3')

    const anonKey = getAnonymousKey(new Headers(extraHTTPHeaders))
    await expect
      .poll(async () => {
        const record = await db.query.postLikes.findFirst({
          where: { postSlug: COMMENT_DELETE_AND_LIKE_POST_SLUG, anonKey },
        })
        return record?.likeCount
      })
      .toBe(3)

    const saveResponse = await saved
    const result = (await saveResponse.json()) as { json: LikeCountOutput }
    expect(result.json.likes).toBe((initial?.likes ?? 0) + 3)
    await page.reload()
    await expect(likeButton).toHaveAccessibleDescription('3 / 3')
    await expect(likeButton).toBeDisabled()

    // The aria-disabled control still handles pointer clicks to explain the limit.
    await expect(likeButton).toHaveAttribute('aria-disabled', 'true')
    await likeButton.dispatchEvent('click')

    await expect(page.getByText(en.error_like_limit_reached, { exact: true })).toBeVisible()
    await expect(likeButton).toHaveAccessibleDescription('3 / 3')

    const response = await page.request.post('/api/rpc/posts/like', {
      data: { json: { slug: COMMENT_DELETE_AND_LIKE_POST_SLUG, value: 1 } },
    })

    expect(response.status()).toBe(400)
    expect(await response.json()).toMatchObject({ json: { code: 'BAD_REQUEST' } })

    await page.reload()
    await expect(likeButton).toHaveAccessibleDescription('3 / 3')
    expect(
      await db.query.postLikes.findFirst({
        where: { postSlug: COMMENT_DELETE_AND_LIKE_POST_SLUG, anonKey },
      }),
    ).toMatchObject({ likeCount: 3 })
  })
})
