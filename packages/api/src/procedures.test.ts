import type { Context } from './context'

import { checkRateLimit } from '@nelsonlaidev/kv'
import { call } from '@orpc/server'
import { expect, test, vi } from 'vitest'

import { publicProcedure, publicQuery } from './procedures'

vi.mock('@nelsonlaidev/kv', () => ({ checkRateLimit: vi.fn<typeof checkRateLimit>(), ratelimit: {} }))
vi.mock('./env', () => ({ ENV: { IP_ADDRESS_SALT: 'test-only' } }))

test('an unavailable limiter permits explicit reads and blocks mutations before the handler', async () => {
  vi.mocked(checkRateLimit).mockResolvedValue('unavailable')
  const context = { headers: new Headers() } as Context
  const write = vi.fn<() => string>(() => 'created')
  await expect(
    call(
      publicQuery.handler(() => 'read'),
      undefined,
      { context },
    ),
  ).resolves.toBe('read')
  await expect(call(publicProcedure.handler(write), undefined, { context })).rejects.toMatchObject({
    code: 'SERVICE_UNAVAILABLE',
  })
  expect(write).not.toHaveBeenCalled()
})
