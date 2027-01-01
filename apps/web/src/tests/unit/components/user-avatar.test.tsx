// cspell:ignore Élodie Durand, lodie
import { render } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { UserAvatar } from '@/components/user-avatar'

describe('UserAvatar fallback', () => {
  test.each([
    { name: 'Nelson', expected: 'N' },
    { name: 'Nelson Lai', expected: 'NL' },
    { name: 'Nelson Middle Lai', expected: 'NM' },
    { name: 'nelson lai', expected: 'nl' },
    { name: ' Nelson  Lai ', expected: 'NL' },
    { name: '', expected: '' },
    { name: '   ', expected: '' },
    { name: 'Jean-Luc Picard', expected: 'JP' },
    { name: 'Élodie Durand', expected: 'ÉD' },
    { name: 'E\u0301lodie Durand', expected: 'E\u0301D' },
    { name: '王 小明', expected: '王小' },
    { name: '𠮷田 太郎', expected: '𠮷太' },
    { name: '👩🏽‍💻 Lai', expected: '👩🏽‍💻L' },
  ])('renders "$expected" for "$name"', ({ name, expected }) => {
    const { container } = render(<UserAvatar name={name} />)

    expect(container.textContent).toBe(expected)
  })
})
