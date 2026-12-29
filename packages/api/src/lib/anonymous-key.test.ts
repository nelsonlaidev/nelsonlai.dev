import { describe, expect, test, vi } from 'vitest'

import { getAnonymousKey } from './anonymous-key'

vi.mock('../env', () => ({ ENV: { IP_ADDRESS_SALT: 'local-test-only' } }))

describe('anonymous client identity', () => {
  test('uses the trusted Cloudflare IP and rejects invalid values', () => {
    const first = new Headers({ 'cf-connecting-ip': '198.51.100.23' })

    expect(getAnonymousKey(first)).toBe(getAnonymousKey(first))
    expect(getAnonymousKey(first)).not.toBe(getAnonymousKey(new Headers({ 'cf-connecting-ip': '198.51.100.24' })))
    expect(getAnonymousKey(new Headers({ 'cf-connecting-ip': 'invalid' }))).toBe(getAnonymousKey(new Headers()))
  })
})

test.each(['', 'unknown', '198.51.100.23, 198.51.100.24', '192.0.2.10:443', '[2001:db8::1]'])(
  'ignores malformed IP %s and untrusted fallbacks',
  (address) => {
    const headers = new Headers({
      'cf-connecting-ip': address,
      'x-forwarded-for': '192.0.2.100',
      'x-real-ip': '192.0.2.101',
    })

    expect(getAnonymousKey(headers)).toBe(getAnonymousKey(new Headers()))
  },
)

test('accepts IPv6 and trims surrounding whitespace', () => {
  const key = getAnonymousKey(new Headers({ 'cf-connecting-ip': '2001:db8::1' }))

  expect(key).not.toBe(getAnonymousKey(new Headers()))
  expect(key).toBe(getAnonymousKey(new Headers({ 'cf-connecting-ip': ' 2001:db8::1 ' })))
})

test('separates local preview clients and gives the edge address precedence', () => {
  const headers = new Headers()
  expect(getAnonymousKey(headers, 'first')).not.toBe(getAnonymousKey(headers, 'second'))
  headers.set('cf-connecting-ip', '198.51.100.24')
  expect(getAnonymousKey(headers, 'first')).toBe(getAnonymousKey(headers, 'second'))
})
