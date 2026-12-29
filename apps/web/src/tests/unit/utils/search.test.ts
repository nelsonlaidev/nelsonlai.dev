import { expect, test } from 'vitest'

import { indexSearchItem, normalizeSearch, searchScore } from '@/lib/search'

test('search folds Latin accents and width without merging distinct kana', () => {
  expect(normalizeSearch('CAFÉ')).toBe('cafe')
  expect(normalizeSearch('１２３')).toBe('123')
  expect(normalizeSearch('cafe\u0301')).toBe('cafe')
  expect(normalizeSearch('が か ば ぱ は')).toBe('が か ば ぱ は')
  expect(normalizeSearch('カ\u3099')).toBe('ガ')
  expect(searchScore(indexSearchItem({ title: 'は', aliases: '' }), normalizeSearch('ば'))).toBe(0)
})
