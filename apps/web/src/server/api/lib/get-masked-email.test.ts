import { expect, test } from 'vitest'

import { getMaskedEmail } from './get-masked-email'

test.each([
  ['a@example.org', '***@example.org'],
  ['ab@example.org', 'a***@example.org'],
  ['reader@example.org', 're***@example.org'],
  ['invalid', '***'],
])('masks %s', (email, expected) => {
  expect(getMaskedEmail(email)).toBe(expected)
})
