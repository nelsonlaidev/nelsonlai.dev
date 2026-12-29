import { afterEach, expect, test, vi } from 'vitest'

import { sendGuestbookNotification } from './discord'

vi.mock('../env', () => ({
  ENV: { SITE_URL: 'https://example.org', DISCORD_WEBHOOK_URL: 'https://example.org/webhook' },
}))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

test('guestbook alerts send only a generic title and a link to the guestbook', async () => {
  vi.stubEnv('NODE_ENV', 'production')
  const send = vi.fn<typeof fetch>().mockResolvedValue(new Response())
  vi.stubGlobal('fetch', send)
  await sendGuestbookNotification()
  expect(send).toHaveBeenCalledOnce()
  const body = send.mock.calls[0]?.[1]?.body
  if (typeof body !== 'string') throw new TypeError('Expected a JSON payload')
  expect(JSON.parse(body)).toEqual({
    username: 'Guestbook Bot',
    allowed_mentions: { parse: [] },
    embeds: [{ title: 'New guestbook message', url: 'https://example.org/guestbook' }],
  })
})
