import type { ColumnDef } from '@tanstack/react-table'
import type { AdminCommentListOutput } from '../../types'
import type { features } from '../table-features'

import { Link } from '@tanstack/react-router'
import { ReplyIcon } from 'lucide-react'

import { UserAvatar } from '@/components/user-avatar'
import { m } from '@/paraglide/messages'

import { DirectoryStatus } from '../../directory-status'
import { FormattedDateCell } from '../formatted-date-cell'

export type Comment = AdminCommentListOutput['comments'][number]

export function getColumns(titles: Map<string, string>): Array<ColumnDef<typeof features, Comment>> {
  return [
    {
      accessorKey: 'userId',
      header: m.admin_comments_table_comment(),
      cell: ({ row }) => {
        const { user } = row.original
        const userName = user?.name ?? m.common_labels_deleted_user()

        return (
          <div className='flex min-w-0 items-center gap-3.25 max-[1151px]:gap-2.5 max-[701px]:items-start max-[701px]:gap-3'>
            <UserAvatar
              id={user?.id}
              name={userName}
              avatarSeed={user?.avatarSeed}
              author={user?.role === 'admin'}
              aria-hidden='true'
              className='size-9.25 max-[821px]:size-8 max-[701px]:size-9'
            />
            <span className='min-w-0'>
              <strong dir='auto' className='block truncate text-admin-lg font-semibold'>
                {row.original.parentId && (
                  <>
                    <span className='sr-only'>{m.admin_reply()}</span>
                    <ReplyIcon aria-hidden='true' className='mr-1.5 inline size-4 align-[-2px] text-copy' />
                  </>
                )}
                {userName}
              </strong>
              <span
                dir='auto'
                className='mt-0.75 block truncate text-admin-md font-[425] text-copy max-[701px]:line-clamp-2 max-[701px]:whitespace-normal'
              >
                {row.original.body || m.admin_deleted()}
              </span>
            </span>
          </div>
        )
      },
    },
    {
      accessorKey: 'postSlug',
      header: m.admin_comments_table_post(),
      cell: ({ row }) => (
        <Link
          to='/blog/$slug'
          params={{ slug: row.original.postSlug }}
          search={{
            comment: row.original.parentId ?? row.original.id,
            ...(row.original.parentId && { reply: row.original.id }),
          }}
          className='relative z-1 text-foreground underline-offset-4 hover:underline'
        >
          {titles.get(row.original.postSlug) ?? row.original.postSlug}
        </Link>
      ),
    },
    {
      accessorKey: 'isDeleted',
      header: m.admin_status(),
      cell: ({ row }) => <DirectoryStatus account={false} flagged={row.original.isDeleted} />,
    },
    {
      accessorKey: 'createdAt',
      header: m.admin_comments_table_created_at(),
      cell: ({ row }) => <FormattedDateCell date={row.original.createdAt} />,
    },
  ]
}
