import type { OnChangeFn, PaginationState } from '@tanstack/react-table'
import type { Comment } from './columns'

import { useTable } from '@tanstack/react-table'
import { useMemo } from 'react'

import { m } from '@/paraglide/messages'

import { AdminDataTable } from '../admin-data-table'
import { features } from '../table-features'
import { getColumns } from './columns'

type CommentsTableProps = {
  titles: Map<string, string>
  comments: Comment[]
  totalCount: number
  pageCount: number
  pagination: PaginationState
  onPaginationChange: OnChangeFn<PaginationState>
  onClear?: () => void
  onOpen: (entry: Comment) => void
  isFetching?: boolean
}

export function CommentsTable(props: CommentsTableProps) {
  const { comments, pageCount, pagination, onPaginationChange, isFetching = false } = props
  const columns = useMemo(() => getColumns(props.titles), [props.titles])

  const table = useTable({
    features,
    data: comments,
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
      detailLabel={m.admin_comment_info()}
      label={m.admin_dashboard_stats_comments()}
      emptyMessage={m.admin_comments_table_empty()}
      isFetching={isFetching}
    />
  )
}
