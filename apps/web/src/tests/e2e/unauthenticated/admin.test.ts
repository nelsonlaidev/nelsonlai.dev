import { expect, test } from '../fixtures/test'

test.describe('admin route protection', () => {
  for (const prefix of ['', '/zh-TW']) {
    for (const path of ['/admin', '/admin/users', '/admin/comments']) {
      test(`redirects unauthenticated visitors from ${prefix}${path} to ${prefix || '/'}`, async ({ page }) => {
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
    test(`rejects direct access to /api/rpc/${path} without a session`, async ({ request }) => {
      const response = await request.post(`/api/rpc/${path}`, {
        data: { json: path === 'admin/trends' ? { days: 7, timezone: 'UTC' } : {} },
      })

      expect(response.status()).toBe(401)
      expect(await response.json()).toMatchObject({ json: { code: 'UNAUTHORIZED' } })
    })
  }
})
