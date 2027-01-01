import type { AdminUser } from '../types'
import type { Column } from './admin-data-table'

import { ShieldIcon } from 'lucide-react'

import { UserAvatar } from '@/components/user-avatar'
import { m } from '@/paraglide/messages'

import { DirectoryStatus } from '../directory-status'
import { FormattedDateCell } from './formatted-date-cell'

export function getUserColumns(): Array<Column<AdminUser>> {
  return [
    {
      id: 'name',
      header: m.admin_users_table_user(),
      cell: (user) => (
        <span className='flex min-w-0 items-center gap-3.25 max-[1151px]:gap-2.5 max-[701px]:gap-3'>
          <UserAvatar
            id={user.id}
            name={user.name}
            avatarSeed={user.avatarSeed}
            author={user.role === 'admin'}
            aria-hidden='true'
            className='size-9.25 max-[821px]:size-8 max-[701px]:size-9'
          />
          <span className='min-w-0'>
            <strong dir='auto' className='block truncate text-admin-lg font-semibold'>
              {user.name}
            </strong>
            <small
              dir='auto'
              className='mt-px block truncate text-admin-sm font-[425] text-copy max-[821px]:text-admin-xs max-[701px]:text-admin-sm'
            >
              {user.email}
            </small>
          </span>
        </span>
      ),
    },
    {
      id: 'role',
      header: m.admin_users_table_role(),
      cell: (user) =>
        user.role === 'admin' ? (
          <span className='inline-flex items-center gap-1.5 font-emphasis text-foreground'>
            <ShieldIcon aria-hidden='true' className='size-4 max-[821px]:hidden' />
            {m.admin_owner()}
          </span>
        ) : (
          m.admin_member()
        ),
    },
    {
      id: 'banned',
      header: m.admin_status(),
      cell: (user) => <DirectoryStatus account={true} flagged={user.banned} />,
    },
    {
      id: 'createdAt',
      header: m.admin_users_table_created_at(),
      cell: (user) => <FormattedDateCell date={user.createdAt} />,
    },
  ]
}
