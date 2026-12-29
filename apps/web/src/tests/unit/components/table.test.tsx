import { Table } from '@nelsonlaidev/ui/components/table'
import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { expect, test } from 'vitest'

test('the table and its scroll container receive separate props and refs', () => {
  const tableRef = createRef<HTMLTableElement>()
  const containerRef = createRef<HTMLDivElement>()

  render(
    <Table
      ref={tableRef}
      caption='Inventory'
      className='table-fixed'
      containerProps={{
        ref: containerRef,
        role: 'region',
        'aria-label': 'Stock levels',
        tabIndex: 0,
        className: 'rounded-none',
      }}
    />,
  )

  const container = screen.getByRole('region', { name: 'Stock levels' })
  const table = screen.getByRole('table', { name: 'Inventory' })
  expect(containerRef.current).toBe(container)
  expect(tableRef.current).toBe(table)
  expect(container).toHaveClass('overflow-x-auto', 'rounded-none')
  expect(container).not.toHaveClass('rounded-xl')
  expect(container).toHaveAttribute('tabindex', '0')
  expect(table).toHaveClass('table-fixed')
  expect(table).not.toHaveAttribute('tabindex')
})

test('the scroll container has no explicit tab stop before overflow is detected', () => {
  render(<Table aria-label='Inventory' />)

  const table = screen.getByRole('table', { name: 'Inventory' })
  expect(table.parentElement).toHaveAttribute('data-slot', 'table-container')
  expect(table.parentElement).not.toHaveAttribute('tabindex')
})
