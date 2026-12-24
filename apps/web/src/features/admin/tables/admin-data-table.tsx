import type { ReactTable, RowData } from '@tanstack/react-table'
import type { features } from './table-features'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@detent/ui/components/table'
import { css } from '@detent/ui/css'
import { flexRender } from '@tanstack/react-table'
import { MoreHorizontalIcon, SearchIcon } from 'lucide-react'

import { m } from '@/paraglide/messages'

import { TablePagination } from './table-pagination'

type AdminDataTableProps<TData extends RowData> = {
  table: ReactTable<typeof features, TData>
  totalCount: number
  label: string
  emptyMessage: string
  detailLabel: string
  onClear?: () => void
  onOpen: (entry: TData) => void
  isFetching?: boolean
}

// Mobile cards use block and grid layouts. Explicit roles keep native table semantics in WebKit.
// oxlint-disable jsx-a11y/prefer-tag-over-role
export function AdminDataTable<TData extends RowData>(props: AdminDataTableProps<TData>) {
  const { table, label, emptyMessage, isFetching = false } = props

  const rows = table.getRowModel().rows

  return (
    <div
      className={css({
        display: 'flex',
        gap: '4.75',
        flexDirection: 'column',
        minWidth: '0',
        '& [data-slot=table-container]': {
          borderInlineWidth: '0px',
          borderRadius: 'none',
          backgroundColor: 'transparent',
        },
        '@media (width >= 701px)': { '& [data-slot=table-container]': { borderTopWidth: '0px' } },
      })}
      aria-busy={isFetching}
    >
      <Table
        role='table'
        className={css({
          lineHeight: 'compact',
          tableLayout: 'fixed',
          '@media (width < 1151px)': { fontSize: 'admin.sm' },
          '@media (width < 701px)': { display: 'block' },
        })}
        aria-label={label}
      >
        <TableHeader
          role='rowgroup'
          hidden={rows.length === 0}
          className={css({ '@media (width < 701px)': { srOnly: true } })}
        >
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow role='row' key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  role='columnheader'
                  key={header.id}
                  className={css({
                    borderTopWidth: '1px',
                    color: 'copy',
                    truncate: true,
                    _first: {
                      borderBottomLeftRadius: '[9px]',
                      borderTopLeftRadius: '[9px]',
                      width: '[37%]',
                      paddingLeft: '3.75',
                    },
                    '[data-directory=comments] &': {
                      '&:first-child': { width: '[40%]' },
                      '&:nth-child(2)': { width: '[22%]' },
                      '&:nth-child(3)': { width: '[16%]' },
                    },
                    '&:nth-child(2)': { width: '[19%]' },
                    '&:nth-child(3)': { width: '[19%]' },
                    '@media (width < 1151px)': {
                      paddingInline: '1.75',
                      _first: { paddingLeft: '2.25' },
                    },
                  })}
                >
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
              <TableHead
                role='columnheader'
                className={css({
                  borderTopWidth: '1px',
                  borderBottomRightRadius: '[9px]',
                  borderTopRightRadius: '[9px]',
                  width: '[3.375rem]',
                })}
                aria-label={props.detailLabel}
              />
            </TableRow>
          ))}
        </TableHeader>
        <TableBody role='rowgroup' className={css({ '@media (width < 701px)': { display: 'block' } })}>
          {rows.length > 0 ? (
            rows.map((row) => (
              <TableRow
                role='row'
                key={row.id}
                className={css({
                  cursor: 'pointer',
                  position: 'relative',
                  _focusWithin: { backgroundColor: 'muted' },
                  '@media (width < 701px)': {
                    display: 'grid',
                    alignItems: 'center',
                    columnGap: '2.75',
                    gridTemplateColumns: 'minmax(0, 1fr) auto auto',
                    paddingBlock: '3.75',
                  },
                  '@media (width < 431px)': { columnGap: '1.75' },
                })}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    role='cell'
                    key={cell.id}
                    className={css({
                      maxWidth: 'full',
                      minWidth: '0',
                      paddingBlock: '0',
                      fontWeight: '[435]',
                      lineHeight: 'compact',
                      truncate: true,
                      '&:nth-child(2)': { color: 'copy' },
                      '&:nth-child(4)': { color: 'copy' },
                      '@media (width < 1151px)': { paddingInline: '1.75' },
                      '@media (width < 701px)': {
                        paddingInline: '0',
                        '&:not(:first-child)': { marginTop: '1.75' },
                        _first: { gridColumn: '1 / -1', paddingRight: '[2.1875rem]' },
                        '&:nth-child(2)': { fontSize: 'admin.xs' },
                        '&:nth-child(4)': { fontSize: 'admin.xs' },
                      },
                      '@media (width < 431px)': {
                        '&:nth-child(2)': { fontSize: '[11px]' },
                        '&:nth-child(4)': { fontSize: '[11px]' },
                      },
                      '@media (width >= 361px)': {
                        '@media (width < 701px)': { '&:nth-child(2)': { marginLeft: '12' } },
                      },
                      '@media (width >= 701px)': {
                        height: '[4.625rem]',
                        '[data-directory=comments] &': { height: '[5.25rem]' },
                        '@media (width < 1151px)': { _first: { paddingLeft: '2.25' } },
                      },
                      '@media (width >= 1151px)': {
                        paddingInline: '3',
                        _first: { paddingLeft: '3.75' },
                      },
                    })}
                  >
                    {cell.column.id === table.getVisibleLeafColumns()[0]?.id ? (
                      <button
                        type='button'
                        onClick={() => {
                          props.onOpen(row.original)
                        }}
                        className={css({
                          display: 'block',
                          width: 'full',
                          textAlign: 'left',
                          _after: { inset: '0', position: 'absolute', content: '""' },
                        })}
                      >
                        <span className={css({ srOnly: true })}>{props.detailLabel}</span>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </button>
                    ) : (
                      flexRender(cell.column.columnDef.cell, cell.getContext())
                    )}
                  </TableCell>
                ))}
                <TableCell
                  role='cell'
                  className={css({
                    minWidth: '0',
                    paddingInline: '2.5',
                    paddingBlock: '0',
                    pointerEvents: 'none',
                    '@media (width < 701px)': {
                      position: 'absolute',
                      right: '0',
                      top: '4',
                      paddingInline: '0',
                    },
                  })}
                >
                  <MoreHorizontalIcon
                    aria-hidden='true'
                    className={css({
                      strokeWidth: '3.1',
                      borderRadius: 'control',
                      boxSize: '[2.125rem]',
                      padding: '1.75',
                      color: 'copy',
                    })}
                  />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow role='row' data-state='empty' className={css({ '@media (width < 701px)': { display: 'block' } })}>
              <TableCell
                role='cell'
                colSpan={table.getAllLeafColumns().length + 1}
                className={css({
                  paddingInline: '2',
                  paddingBlock: '[4.375rem]',
                  textAlign: 'center',
                  '@media (width < 701px)': { display: 'block' },
                  '@media (width >= 701px)': { borderTopWidth: '1px' },
                })}
              >
                <div
                  className={css({
                    display: 'grid',
                    gap: '3.5',
                    fontSize: 'admin.lg',
                    lineHeight: 'compact',
                    justifyItems: 'center',
                  })}
                >
                  <SearchIcon aria-hidden='true' className={css({ boxSize: '7', color: 'copy' })} />
                  <strong>{m.admin_empty()}</strong>
                  <span className={css({ srOnly: true })}>{emptyMessage}</span>
                  {props.onClear && (
                    <button
                      type='button'
                      onClick={props.onClear}
                      className={css({
                        borderRadius: 'control',
                        paddingInline: '4',
                        paddingBlock: '2.25',
                        fontSize: 'admin.md',
                        fontWeight: 'emphasis',
                        backgroundColor: 'sidebar-accent',
                      })}
                    >
                      {m.admin_clear()}
                    </button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <TablePagination table={table} totalCount={props.totalCount} disabled={isFetching} />
    </div>
  )
}
// oxlint-enable jsx-a11y/prefer-tag-over-role
