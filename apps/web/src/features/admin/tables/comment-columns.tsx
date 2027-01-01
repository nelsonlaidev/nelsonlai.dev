import type { AdminComment } from '../types'
import type { Column } from './admin-data-table'

import { Link } from '@tanstack/react-router'
import { ReplyIcon } from 'lucide-react'

import { UserAvatar } from '@/components/user-avatar'
import { getCommentLinkParams } from '@/lib/get-comment-link-params'
import { m } from '@/paraglide/messages'

import { DirectoryStatus } from '../directory-status'
import { FormattedDateCell } from './formatted-date-cell'

export function getCommentColumns(titles: Map<string, string>): Array<Column<AdminComment>> {
  return [
    {
      id: 'userId',
      header: m.admin_comments_table_comment(),
      cell: (comment) => {
        const { user } = comment
        const userName = user?.name ?? m.common_labels_deleted_user()

        return (
          <span className='flex min-w-0 items-center gap-3.25 max-[1151px]:gap-2.5 max-[701px]:items-start max-[701px]:gap-3'>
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
                {comment.parentId && (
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
                {comment.body || m.admin_deleted()}
              </span>
            </span>
          </span>
        )
      },
    },
    {
      id: 'postSlug',
      header: m.admin_comments_table_post(),
      cell: (comment) => (
        <Link
          to='/blog/$slug'
          params={{ slug: comment.postSlug }}
          search={getCommentLinkParams(comment)}
          className='relative z-1 text-foreground underline-offset-4 hover:underline'
        >
          {titles.get(comment.postSlug) ?? comment.postSlug}
        </Link>
      ),
    },
    {
      id: 'isDeleted',
      header: m.admin_status(),
      cell: (comment) => <DirectoryStatus account={false} flagged={comment.isDeleted} />,
    },
    {
      id: 'createdAt',
      header: m.admin_comments_table_created_at(),
      cell: (comment) => <FormattedDateCell date={comment.createdAt} />,
    },
  ]
}
