import type { ReactTable, RowData } from '@tanstack/react-table'
import type { features } from './table-features'

import { Button } from '@detent/ui/components/button'
import { ResponsiveSelect } from '@detent/ui/components/select'
import { css } from '@detent/ui/css'
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from 'lucide-react'

import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

type TablePaginationProps<TData extends RowData> = {
  table: ReactTable<typeof features, TData>
  totalCount: number
  disabled?: boolean
}

export function TablePagination<TData extends RowData>(props: TablePaginationProps<TData>) {
  const { table, totalCount, disabled = false } = props
  const { pageIndex, pageSize } = table.state.pagination
  const first = pageIndex * pageSize
  const last = first + table.getRowModel().rows.length
  const pageCount = Math.max(1, table.getPageCount())
  const locale = getLocale()

  return (
    <div
      className={css({
        display: 'flex',
        gap: '4',
        alignItems: 'center',
        fontSize: '[.875rem]',
        lineHeight: 'compact',
        flexWrap: 'wrap',
        '@media (width < 701px)': { gap: '1.75', fontSize: 'admin.xs' },
        '@media (width < 361px)': { display: 'grid', gridTemplateColumns: '1fr auto' },
      })}
    >
      <span className={css({ marginRight: 'auto', color: 'copy', fontVariantNumeric: 'tabular-nums' })}>
        {totalCount
          ? `${(first + 1).toLocaleString(locale)}–${last.toLocaleString(locale)} / ${totalCount.toLocaleString(locale)}`
          : '0'}
      </span>
      <ResponsiveSelect
        containerClassName={css({
          borderRadius: 'var(--ui-radius)',
          height: '[2.125rem]',
          backgroundColor: 'background',
          boxShadow: '[0 1px 2px #00000008]',
          '&:has(:disabled)': { opacity: 0.75 },
          _hover: { backgroundColor: 'sidebar-accent' },
          '@media (width < 701px)': { '& > svg': { right: '1.25' } },
        })}
        aria-label={m.admin_pagination_rows_per_page()}
        className={css({ '@media (width < 701px)': { paddingLeft: '2', paddingRight: '[1.4375rem]' } })}
        value={String(pageSize)}
        disabled={disabled}
        options={[10, 25, 50].map((size) => ({ value: String(size), label: String(size) }))}
        onValueChange={(value) => {
          table.setPageSize(Number(value))
        }}
      />
      <div
        className={css({
          display: 'flex',
          gap: '1.5',
          alignItems: 'center',
          '& > [data-slot=button]': {
            borderColor: 'var(--edge)',
            borderRadius: 'control',
            boxSize: '[2.125rem]',
            color: 'copy',
            backgroundColor: 'background',
            boxShadow: '[0 1px 2px #00000008]',
          },
          '@media (hover: hover)': {
            '& > [data-slot=button]:hover': { color: 'foreground', backgroundColor: 'sidebar-accent' },
          },
          '& > [data-slot=button]:disabled': { opacity: 0.4 },
          '@media (width < 361px)': { justifyContent: 'center', gridColumn: '1 / -1' },
        })}
      >
        <Button
          variant='outline'
          size='icon'
          onClick={() => {
            table.setPageIndex(0)
          }}
          className={css({ '@media (width >= 361px)': { '@media (width < 701px)': { display: 'none' } } })}
          aria-label={m.admin_pagination_go_to_first_page()}
          disabled={!table.getCanPreviousPage() || disabled}
        >
          <ChevronsLeftIcon aria-hidden='true' />
        </Button>
        <Button
          variant='outline'
          size='icon'
          onClick={() => {
            table.previousPage()
          }}
          aria-label={m.admin_pagination_go_to_previous_page()}
          disabled={!table.getCanPreviousPage() || disabled}
        >
          <ChevronLeftIcon aria-hidden='true' />
        </Button>
        <span className={css({ marginInline: '2', '@media (width < 701px)': { marginInline: '0.5' } })}>
          <span aria-hidden='true'>
            {pageIndex + 1} / {pageCount}
          </span>
          <span className={css({ srOnly: true })}>
            {m.admin_pagination_page_of({ page: pageIndex + 1, total: pageCount })}
          </span>
        </span>
        <Button
          variant='outline'
          size='icon'
          onClick={() => {
            table.nextPage()
          }}
          aria-label={m.admin_pagination_go_to_next_page()}
          disabled={!table.getCanNextPage() || disabled}
        >
          <ChevronRightIcon aria-hidden='true' />
        </Button>
        <Button
          variant='outline'
          size='icon'
          onClick={() => {
            table.setPageIndex(table.getPageCount() - 1)
          }}
          className={css({ '@media (width >= 361px)': { '@media (width < 701px)': { display: 'none' } } })}
          aria-label={m.admin_pagination_go_to_last_page()}
          disabled={!table.getCanNextPage() || disabled}
        >
          <ChevronsRightIcon aria-hidden='true' />
        </Button>
      </div>
    </div>
  )
}
