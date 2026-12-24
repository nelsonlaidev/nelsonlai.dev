import type { ColumnDef } from '@tanstack/react-table'
import type { AdminCommentListOutput } from '../../types'
import type { features } from '../table-features'

import { css } from '@detent/ui/css'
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
          <div
            className={css({
              display: 'flex',
              gap: '3.25',
              alignItems: 'center',
              minWidth: '0',
              '@media (width < 1151px)': { gap: '2.5' },
              '@media (width < 701px)': { gap: '3', alignItems: 'flex-start' },
            })}
          >
            <UserAvatar
              id={user?.id}
              name={userName}
              avatarSeed={user?.avatarSeed}
              author={user?.role === 'admin'}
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
                {row.original.parentId && (
                  <>
                    <span className={css({ srOnly: true })}>{m.admin_reply()}</span>
                    <ReplyIcon
                      aria-hidden='true'
                      className={css({
                        display: 'inline',
                        boxSize: '4',
                        marginRight: '1.5',
                        color: 'copy',
                        verticalAlign: '-2px',
                      })}
                    />
                  </>
                )}
                {userName}
              </strong>
              <span
                dir='auto'
                className={css({
                  display: 'block',
                  marginTop: '0.75',
                  color: 'copy',
                  fontSize: 'admin.md',
                  fontWeight: '[425]',
                  truncate: true,
                  '@media (width < 701px)': { lineClamp: 2, whiteSpace: 'normal' },
                })}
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
          className={css({
            zIndex: '[1]',
            position: 'relative',
            color: 'foreground',
            textUnderlineOffset: '4px',
            _hover: { textDecorationLine: 'underline' },
          })}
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
