import type { ColumnDef } from '@tanstack/react-table'
import type { AdminUserListOutput } from '../../types'
import type { features } from '../table-features'

import { css } from '@detent/ui/css'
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
        <div
          className={css({
            display: 'flex',
            gap: '3.25',
            alignItems: 'center',
            minWidth: '0',
            '@media (width < 1151px)': { gap: '2.5' },
            '@media (width < 701px)': { gap: '3' },
          })}
        >
          <UserAvatar
            id={row.original.id}
            name={row.original.name}
            avatarSeed={row.original.avatarSeed}
            author={row.original.role === 'admin'}
            aria-hidden='true'
            className={css({
              boxSize: '[2.3125rem]',
              '@media (width < 821px)': { boxSize: '8' },
              '@media (width < 701px)': { boxSize: '9' },
            })}
          />
          <span className={css({ minWidth: '0' })}>
            <strong
              dir='auto'
              className={css({ display: 'block', fontSize: 'admin.lg', fontWeight: 'semibold', truncate: true })}
            >
              {row.original.name}
            </strong>
            <small
              dir='auto'
              className={css({
                display: 'block',
                marginTop: 'px',
                color: 'copy',
                fontSize: 'admin.sm',
                fontWeight: '[425]',
                truncate: true,
                '@media (width < 821px)': { fontSize: 'admin.xs' },
                '@media (width < 701px)': { fontSize: 'admin.sm' },
              })}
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
          <span
            className={css({
              display: 'inline-flex',
              gap: '1.5',
              alignItems: 'center',
              color: 'foreground',
              fontWeight: 'emphasis',
            })}
          >
            <ShieldIcon
              aria-hidden='true'
              className={css({ boxSize: '4', '@media (width < 821px)': { display: 'none' } })}
            />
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
