import type { APIResponse } from '@playwright/test'

import { randomBytes } from 'node:crypto'

import { createRange } from '@nelsonlaidev/utils'

import { COMMENT_SUBMIT_AND_VIEW_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'

async function reachLimit(send: () => Promise<APIResponse>) {
  let limited = false

  // Cap the burst at ten concurrent requests and stop at the first rejection.
  for (let batch = 0; batch < 12 && !limited; batch += 1) {
    // Each batch depends on whether the previous one reached the limit.
    // oxlint-disable-next-line no-await-in-loop
    const responses = await Promise.all(createRange(10).map(async () => send()))
    for (const response of responses) expect(response.ok() || response.status() === 429).toBe(true)

    limited = responses.some((response) => response.status() === 429)
  }
}

test.describe('request isolation', () => {
  for (const { name, path, options } of [
    {
      name: 'RPC',
      path: '/api/rpc/posts/likes',
      options: { method: 'POST', data: { json: { slug: COMMENT_SUBMIT_AND_VIEW_POST_SLUG } } },
    },
    { name: 'auth', path: '/api/auth/get-session', options: { method: 'GET' } },
  ]) {
    test(`keeps ${name} rate limits isolated after one client is throttled`, async ({
      request,
      playwright,
      baseURL,
      extraHTTPHeaders,
    }) => {
      // Follow the fixture's /64 subnet pattern so Better Auth treats this as an independent client.
      const address = randomBytes(4)
      const ip = `2001:db8:${address.readUInt16BE(0).toString(16)}:${address.readUInt16BE(2).toString(16)}::1`
      const otherClient = await playwright.request.newContext({
        baseURL,
        extraHTTPHeaders: { ...extraHTTPHeaders, 'cf-connecting-ip': ip, 'x-real-ip': ip, 'x-forwarded-for': ip },
      })

      try {
        await expect(await otherClient.fetch(path, options)).toBeOK()

        await reachLimit(async () => request.fetch(path, options))

        const [limitedResponse, independentResponse] = await Promise.all([
          request.fetch(path, options),
          otherClient.fetch(path, options),
        ])
        expect(limitedResponse.status()).toBe(429)
        await expect(independentResponse).toBeOK()
      } finally {
        await otherClient.dispose()
      }
    })
  }
})
