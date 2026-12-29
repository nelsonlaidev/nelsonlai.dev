import type { ColumnDef, OnChangeFn, PaginationState, RowData } from '@tanstack/react-table'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@nelsonlaidev/ui/components/table'
import { flexRender, useTable } from '@tanstack/react-table'
import { MoreHorizontalIcon, SearchIcon } from 'lucide-react'

import { m } from '@/paraglide/messages'

import { features } from './table-features'
import { TablePagination } from './table-pagination'

type AdminDataTableProps<TData extends RowData> = {
  data: TData[]
  columns: Array<ColumnDef<typeof features, TData>>
  pageCount: number
  pagination: PaginationState
  onPaginationChange: OnChangeFn<PaginationState>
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
  const { data, columns, pageCount, pagination, onPaginationChange, label, emptyMessage, isFetching = false } = props

  const table = useTable({
    features,
    data,
    columns,
    pageCount,
    state: { pagination },
    onPaginationChange,
    manualPagination: true,
  })

  const rows = table.getRowModel().rows
  const firstColumnId = table.getVisibleLeafColumns()[0]?.id

  return (
    <div
      className='flex min-w-0 flex-col gap-4.75 **:data-[slot=table-container]:rounded-none **:data-[slot=table-container]:border-x-0 **:data-[slot=table-container]:bg-transparent min-[701px]:**:data-[slot=table-container]:border-t-0'
      aria-busy={isFetching}
    >
      <Table
        role='table'
        className='table-fixed leading-compact max-[1151px]:text-admin-sm max-[701px]:block'
        aria-label={label}
      >
        <TableHeader role='rowgroup' hidden={rows.length === 0} className='max-[701px]:sr-only'>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow role='row' key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  role='columnheader'
                  key={header.id}
                  className='truncate border-t text-copy first:w-[37%] first:rounded-l-[9px] first:pl-3.75! in-data-[directory=comments]:first:w-[40%] nth-2:w-[19%] in-data-[directory=comments]:nth-2:w-[22%] nth-3:w-[19%] in-data-[directory=comments]:nth-3:w-[16%] max-[1151px]:px-1.75! max-[1151px]:first:pl-2.25!'
                >
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
              <TableHead
                role='columnheader'
                className='w-13.5 rounded-r-[9px] border-t'
                aria-label={props.detailLabel}
              />
            </TableRow>
          ))}
        </TableHeader>
        <TableBody role='rowgroup' className='max-[701px]:block'>
          {rows.length > 0 ? (
            rows.map((row) => (
              <TableRow
                role='row'
                key={row.id}
                className='relative cursor-pointer focus-within:bg-muted max-[701px]:grid max-[701px]:grid-cols-[minmax(0,1fr)_auto_auto] max-[701px]:items-center max-[701px]:gap-x-2.75 max-[701px]:py-3.75 max-[431px]:gap-x-1.75'
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    role='cell'
                    key={cell.id}
                    className='max-w-full min-w-0 truncate py-0 leading-compact font-[435] nth-2:text-copy nth-4:text-copy max-[1151px]:px-1.75! max-[701px]:px-0! max-[701px]:not-first:mt-1.75 max-[701px]:first:col-span-full max-[701px]:first:pr-8.75! max-[701px]:nth-2:text-admin-xs max-[701px]:nth-4:text-admin-xs max-[431px]:nth-2:text-[11px] max-[431px]:nth-4:text-[11px] min-[361px]:max-[701px]:nth-2:ml-12 min-[701px]:h-18.5 min-[701px]:in-data-[directory=comments]:h-21 min-[701px]:max-[1151px]:first:pl-2.25! min-[1151px]:px-3! min-[1151px]:first:pl-3.75!'
                  >
                    {cell.column.id === firstColumnId ? (
                      <button
                        type='button'
                        onClick={() => {
                          props.onOpen(row.original)
                        }}
                        className='block w-full text-left after:absolute after:inset-0'
                      >
                        <span className='sr-only'>{props.detailLabel}</span>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </button>
                    ) : (
                      flexRender(cell.column.columnDef.cell, cell.getContext())
                    )}
                  </TableCell>
                ))}
                <TableCell
                  role='cell'
                  className='pointer-events-none min-w-0 px-2.5! py-0 max-[701px]:absolute max-[701px]:top-4 max-[701px]:right-0 max-[701px]:px-0!'
                >
                  <MoreHorizontalIcon
                    aria-hidden='true'
                    className='size-8.5 rounded-control stroke-[3.1] p-1.75 text-copy'
                  />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow role='row' data-state='empty' className='max-[701px]:block'>
              <TableCell
                role='cell'
                colSpan={table.getAllLeafColumns().length + 1}
                className='px-2 py-17.5 text-center max-[701px]:block min-[701px]:border-t sm:px-2'
              >
                <div className='grid justify-items-center gap-3.5 text-admin-lg leading-compact'>
                  <SearchIcon aria-hidden='true' className='size-7 text-copy' />
                  <strong>{m.admin_empty()}</strong>
                  <span className='sr-only'>{emptyMessage}</span>
                  {props.onClear && (
                    <button
                      type='button'
                      onClick={props.onClear}
                      className='rounded-control bg-sidebar-accent px-4 py-2.25 text-admin-md font-emphasis'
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
