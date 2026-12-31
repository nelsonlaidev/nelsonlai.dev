// @vitest-environment node
import { MalformedResponseError, ORPCError } from '@orpc/client'
import { afterEach, expect, test, vi } from 'vitest'

import { reportUnexpectedError } from '@/lib/error-monitoring'
import { orpc } from '@/lib/orpc-client'

vi.mock('@nelsonlaidev/api/routers', () => ({ router: {} }))
vi.mock('@/lib/orpc-context', () => ({ createORPCContext: vi.fn<() => never>() }))
vi.mock('@/lib/error-monitoring', () => ({ reportUnexpectedError: vi.fn<typeof reportUnexpectedError>() }))
vi.mock('@tanstack/react-start', () => ({
  createIsomorphicFn: () => ({ server: () => ({ client: (implementation: unknown) => implementation }) }),
}))

afterEach(() => {
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

test('treats a 499 without a content type as a closed request even with an active signal', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 499 }))
  const { signal } = new AbortController()

  await expect(orpc.spotify.nowPlaying.call(undefined, { signal })).rejects.toMatchObject(
    new ORPCError('CLIENT_CLOSED_REQUEST'),
  )
  expect(reportUnexpectedError).not.toHaveBeenCalled()
})

test.each([new Response(null, { status: 502 }), new Response('invalid', { status: 499 })])(
  'reports other malformed responses (%s)',
  async (response) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(response)

    await expect(orpc.spotify.nowPlaying.call()).rejects.toBeInstanceOf(MalformedResponseError)
    expect(reportUnexpectedError).toHaveBeenCalledOnce()
  },
)
