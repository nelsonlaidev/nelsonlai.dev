import type { ColumnDef } from '@tanstack/react-table'
import type { AdminUserListOutput } from '../../types'
import type { features } from '../table-features'

import { ShieldIcon } from 'lucide-react'

import { UserAvatar } from '@/components/user-avatar'
import { m } from '@/paraglide/messages'

import { DirectoryStatus } from '../../directory-status'
import { FormattedDateCell } from '../formatted-date-cell'

export type User = AdminUserListOutput['users'][number]

export function getColumns(): Array<ColumnDef<typeof features, User>> {
  return [
    {
      accessorKey: 'name',
      header: m.admin_users_table_user(),
      cell: ({ row }) => (
        <div className='flex min-w-0 items-center gap-3.25 max-[1151px]:gap-2.5 max-[701px]:gap-3'>
          <UserAvatar
            id={row.original.id}
            name={row.original.name}
            avatarSeed={row.original.avatarSeed}
            author={row.original.role === 'admin'}
            aria-hidden='true'
            className='size-9.25 max-[821px]:size-8 max-[701px]:size-9'
          />
          <span className='min-w-0'>
            <strong dir='auto' className='block truncate text-admin-lg font-semibold'>
              {row.original.name}
            </strong>
            <small
              dir='auto'
              className='mt-px block truncate text-admin-sm font-[425] text-copy max-[821px]:text-admin-xs max-[701px]:text-admin-sm'
            >
              {row.original.email}
            </small>
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'role',
      header: m.admin_users_table_role(),
      cell: ({ row }) =>
        row.original.role === 'admin' ? (
          <span className='inline-flex items-center gap-1.5 font-emphasis text-foreground'>
            <ShieldIcon aria-hidden='true' className='size-4 max-[821px]:hidden' />
            {m.admin_owner()}
          </span>
        ) : (
          m.admin_member()
        ),
    },
    {
      accessorKey: 'banned',
      header: m.admin_status(),
      cell: ({ row }) => <DirectoryStatus account={true} flagged={row.original.banned} />,
    },
    {
      accessorKey: 'createdAt',
      header: m.admin_users_table_created_at(),
      cell: ({ row }) => <FormattedDateCell date={row.original.createdAt} />,
    },
  ]
}
