import { expect, test, vi } from 'vitest'
import * as z from 'zod'

import { createCache } from './cache'

vi.mock('./redis', () => ({
  redis: {
    get: vi.fn<() => Promise<null>>().mockResolvedValue(null),
    set: vi.fn<() => Promise<string>>().mockResolvedValue('OK'),
  },
}))

test('concurrent cache misses share a load only for the same key', async () => {
  const cache = createCache('test', z.string(), 60)
  const load = vi.fn<() => Promise<string>>().mockResolvedValue('value')

  await Promise.all([cache.getOrLoad('a', load), cache.getOrLoad('a', load), cache.getOrLoad('b', load)])

  expect(load).toHaveBeenCalledTimes(2)
})

test('a failed refresh releases the key for a retry', async () => {
  const cache = createCache('token', z.string(), 60)
  const refresh = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error('expired')).mockResolvedValue('new')

  await expect(cache.deduplicate('grant', refresh)).rejects.toThrow('expired')
  await expect(cache.deduplicate('grant', refresh)).resolves.toBe('new')
})
