import { render } from '@testing-library/react'
import { expect, test } from 'vitest'

import { getLocale } from '@/paraglide/runtime'
import { Counter } from '@/routes/_main/-components/dashboard/counter'

test('shows the localized count exactly once and updates to zero', () => {
  const view = render(<Counter value={12_345} />)

  expect(view.container.textContent).toBe((12_345).toLocaleString(getLocale()))

  view.rerender(<Counter value={0} />)
  expect(view.container.textContent).toBe('0')
})
