import { Button } from '@nelsonlaidev/ui/components/button'
import { ResponsiveSelect } from '@nelsonlaidev/ui/components/select'
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from 'lucide-react'

import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'
import { directoryPageSizes } from '@/schemas/admin'

type TablePaginationProps = {
  page: number
  limit: (typeof directoryPageSizes)[number]
  pageCount: number
  totalCount: number
  disabled: boolean
  onPageChange: (page: number, limit?: (typeof directoryPageSizes)[number]) => void
}

export function TablePagination(props: TablePaginationProps) {
  const { page, limit, pageCount, totalCount, disabled, onPageChange } = props
  const first = (page - 1) * limit
  const last = Math.min(page * limit, totalCount)
  const locale = getLocale()

  return (
    <div className='flex flex-wrap items-center gap-4 text-[.875rem]/compact max-[701px]:gap-1.75 max-[701px]:text-admin-xs max-[361px]:grid max-[361px]:grid-cols-[1fr_auto]'>
      <span className='mr-auto text-copy tabular-nums'>
        {totalCount
          ? `${(first + 1).toLocaleString(locale)}–${last.toLocaleString(locale)} / ${totalCount.toLocaleString(locale)}`
          : '0'}
      </span>
      <ResponsiveSelect
        containerClassName='has-disabled:opacity-75 h-8.5 rounded-control bg-background shadow-[0_1px_2px_#00000008] hover:bg-sidebar-accent max-[701px]:[&>svg]:right-1.25'
        aria-label={m.admin_pagination_rows_per_page()}
        className='max-[701px]:pr-5.75 max-[701px]:pl-2'
        value={String(limit)}
        disabled={disabled}
        options={directoryPageSizes.map((size) => ({ value: String(size), label: String(size) }))}
        onValueChange={(value) => {
          const size = directoryPageSizes.find((option) => String(option) === value)
          if (size && size !== limit) onPageChange(1, size)
        }}
      />
      <div className='flex items-center gap-1.5 *:data-[slot=button]:size-8.5 *:data-[slot=button]:rounded-control *:data-[slot=button]:border-edge *:data-[slot=button]:bg-background *:data-[slot=button]:text-copy *:data-[slot=button]:shadow-[0_1px_2px_#00000008] *:data-[slot=button]:hover:bg-sidebar-accent *:data-[slot=button]:hover:text-foreground *:data-[slot=button]:disabled:opacity-40 max-[361px]:col-span-full max-[361px]:justify-center'>
        <Button
          variant='outline'
          size='icon'
          onClick={() => {
            onPageChange(1)
          }}
          className='min-[361px]:max-[701px]:hidden'
          aria-label={m.admin_pagination_go_to_first_page()}
          disabled={page <= 1 || disabled}
        >
          <ChevronsLeftIcon aria-hidden='true' />
        </Button>
        <Button
          variant='outline'
          size='icon'
          onClick={() => {
            onPageChange(page - 1)
          }}
          aria-label={m.admin_pagination_go_to_previous_page()}
          disabled={page <= 1 || disabled}
        >
          <ChevronLeftIcon aria-hidden='true' />
        </Button>
        <span className='mx-2 max-[701px]:mx-0.5'>
          <span aria-hidden='true'>
            {page} / {pageCount}
          </span>
          <span className='sr-only'>{m.admin_pagination_page_of({ page, total: pageCount })}</span>
        </span>
        <Button
          variant='outline'
          size='icon'
          onClick={() => {
            onPageChange(page + 1)
          }}
          aria-label={m.admin_pagination_go_to_next_page()}
          disabled={page >= pageCount || disabled}
        >
          <ChevronRightIcon aria-hidden='true' />
        </Button>
        <Button
          variant='outline'
          size='icon'
          onClick={() => {
            onPageChange(pageCount)
          }}
          className='min-[361px]:max-[701px]:hidden'
          aria-label={m.admin_pagination_go_to_last_page()}
          disabled={page >= pageCount || disabled}
        >
          <ChevronsRightIcon aria-hidden='true' />
        </Button>
      </div>
    </div>
  )
}
