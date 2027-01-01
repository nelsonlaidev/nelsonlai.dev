import type { DirectoryEntry } from '../types'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@nelsonlaidev/ui/components/table'
import { MoreHorizontalIcon, SearchIcon } from 'lucide-react'

import { m } from '@/paraglide/messages'

export type Column<T> = {
  id: string
  header: string
  cell: (entry: T) => React.ReactNode
}

type AdminDataTableProps<T extends DirectoryEntry> = {
  data: T[]
  columns: Array<Column<T>>
  label: string
  emptyMessage: string
  detailLabel: string
  onClear?: () => void
  onOpen: (entry: T) => void
}

// Mobile cards use block and grid layouts. Explicit roles keep native table semantics in WebKit.
// oxlint-disable jsx-a11y/prefer-tag-over-role
export function AdminDataTable<T extends DirectoryEntry>(props: AdminDataTableProps<T>) {
  const { data, columns, label, emptyMessage } = props

  return (
    <Table
      role='table'
      containerProps={{ className: 'rounded-none border-x-0 bg-transparent min-[701px]:border-t-0' }}
      className='table-fixed leading-compact max-[1151px]:text-admin-sm max-[701px]:block'
      aria-label={label}
    >
      <TableHeader role='rowgroup' hidden={data.length === 0} className='max-[701px]:sr-only'>
        <TableRow role='row'>
          {columns.map((column) => (
            <TableHead
              role='columnheader'
              key={column.id}
              className='truncate border-t text-copy first:w-[37%] first:rounded-l-[9px] first:pl-3.75! in-data-[directory=comments]:first:w-[40%] nth-2:w-[19%] in-data-[directory=comments]:nth-2:w-[22%] nth-3:w-[19%] in-data-[directory=comments]:nth-3:w-[16%] max-[1151px]:px-1.75! max-[1151px]:first:pl-2.25!'
            >
              {column.header}
            </TableHead>
          ))}
          <TableHead role='columnheader' className='w-13.5 rounded-r-[9px] border-t' aria-label={props.detailLabel} />
        </TableRow>
      </TableHeader>
      <TableBody role='rowgroup' className='max-[701px]:block'>
        {data.length > 0 ? (
          data.map((entry) => (
            <TableRow
              role='row'
              key={entry.id}
              className='relative cursor-pointer focus-within:bg-muted max-[701px]:grid max-[701px]:grid-cols-[minmax(0,1fr)_auto_auto] max-[701px]:items-center max-[701px]:gap-x-2.75 max-[701px]:py-3.75 max-[431px]:gap-x-1.75'
            >
              {columns.map((column, index) => (
                <TableCell
                  role='cell'
                  key={column.id}
                  className='max-w-full min-w-0 truncate py-0 leading-compact font-[435] nth-2:text-copy nth-4:text-copy max-[1151px]:px-1.75! max-[701px]:px-0! max-[701px]:not-first:mt-1.75 max-[701px]:first:col-span-full max-[701px]:first:pr-8.75! max-[701px]:nth-2:text-admin-xs max-[701px]:nth-4:text-admin-xs max-[431px]:nth-2:text-[11px] max-[431px]:nth-4:text-[11px] min-[361px]:max-[701px]:nth-2:ml-12 min-[701px]:h-18.5 min-[701px]:in-data-[directory=comments]:h-21 min-[701px]:max-[1151px]:first:pl-2.25! min-[1151px]:px-3! min-[1151px]:first:pl-3.75!'
                >
                  {index === 0 ? (
                    <button
                      type='button'
                      onClick={() => {
                        props.onOpen(entry)
                      }}
                      className='block w-full text-left after:absolute after:inset-0'
                    >
                      <span className='sr-only'>{props.detailLabel}</span>
                      {column.cell(entry)}
                    </button>
                  ) : (
                    column.cell(entry)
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
              colSpan={columns.length + 1}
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
  )
}
// oxlint-enable jsx-a11y/prefer-tag-over-role
