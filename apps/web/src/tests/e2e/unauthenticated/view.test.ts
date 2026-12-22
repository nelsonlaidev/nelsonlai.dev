import { COMMENT_SUBMIT_AND_VIEW_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'

test('counts a view on each article load', async ({ page }) => {
  const increment = '**/api/rpc/posts/incrementView'
  const first = page.waitForResponse(increment)
  await page.goto(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
  const firstResponse = await first
  expect(firstResponse.ok()).toBe(true)
  const initial = (await firstResponse.json()) as { json: { views: number } }

  const next = page.waitForResponse(increment)
  await page.reload()
  const nextResponse = await next
  expect(nextResponse.ok()).toBe(true)
  const current = (await nextResponse.json()) as { json: { views: number } }

  expect(current.json.views).toBeGreaterThan(initial.json.views)
})
