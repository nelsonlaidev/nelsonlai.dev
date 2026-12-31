import { validateLocalDatabaseUrl } from '@nelsonlaidev/db/validate-local-database-url'
import { expect, test } from 'vitest'

test.each([
  'postgres://example.org/site_dev',
  'postgres://localhost/site',
  'postgres://localhost/site_test?host=example.org',
  'https://localhost/site_dev',
  'postgres://localhost/%2F_site_test',
])('rejects an unsafe target %s', (url) => {
  expect(() => validateLocalDatabaseUrl(url)).toThrow('Use the local Compose database')
})

test('reports the target without credentials', () => {
  expect(validateLocalDatabaseUrl('postgres://user:password@localhost:5433/site_test')).toEqual({
    name: 'site_test',
    label: 'localhost:5433/site_test',
  })
})
