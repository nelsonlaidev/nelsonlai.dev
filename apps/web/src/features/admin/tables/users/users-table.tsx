import type { OnChangeFn, PaginationState } from '@tanstack/react-table'
import type { User } from './columns'

import { useTable } from '@tanstack/react-table'
import { useMemo } from 'react'

import { m } from '@/paraglide/messages'

import { AdminDataTable } from '../admin-data-table'
import { features } from '../table-features'
import { getColumns } from './columns'

type UsersTableProps = {
  users: User[]
  totalCount: number
  pageCount: number
  pagination: PaginationState
  onPaginationChange: OnChangeFn<PaginationState>
  onClear?: () => void
  onOpen: (entry: User) => void
  isFetching?: boolean
}

export function UsersTable(props: UsersTableProps) {
  const { users, pageCount, pagination, onPaginationChange, isFetching = false } = props
  const columns = useMemo(() => getColumns(), [])

  const table = useTable({
    features,
    data: users,
    columns,
    pageCount,
    state: { pagination },
    onPaginationChange,
    manualPagination: true,
  })

  return (
    <AdminDataTable
      totalCount={props.totalCount}
      table={table}
      onOpen={props.onOpen}
      onClear={props.onClear}
      detailLabel={m.admin_user_info()}
      label={m.common_labels_users()}
      emptyMessage={m.admin_users_table_empty()}
      isFetching={isFetching}
    />
  )
}
