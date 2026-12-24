import type { AdminCommentListOutput, AdminUserListOutput } from './types'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@detent/ui/components/alert-dialog'
import { Button } from '@detent/ui/components/button'
import { Dialog } from '@detent/ui/components/dialog'
import { Spinner } from '@detent/ui/components/spinner'
import { toast } from '@detent/ui/components/toast'
import { css } from '@detent/ui/css'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  ArrowUpRightIcon,
  CopyIcon,
  LockIcon,
  LockOpenIcon,
  MessagesSquareIcon,
  TrashIcon,
  Undo2Icon,
  UserIcon,
} from 'lucide-react'
import { useState } from 'react'

import { copyText } from '@/components/clipboard'
import { UserAvatar } from '@/components/user-avatar'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { AdminDialogContent } from './admin-dialog-content'
import { DirectoryStatus } from './directory-status'

type DirectoryDetailsProps = {
  entry: AdminCommentListOutput['comments'][number] | AdminUserListOutput['users'][number]
  postTitle?: string
  onClose: () => void
}

export function DirectoryDetails(props: DirectoryDetailsProps) {
  const { entry, onClose, postTitle } = props
  const account = 'email' in entry
  const user = account ? entry : entry.user
  const name = user?.name ?? m.common_labels_deleted_user()
  const flagged = account ? entry.banned : entry.isDeleted
  const role = user?.role === 'admin' ? m.admin_owner() : m.admin_member()
  const positive = account ? 'resume' : 'restore'
  const negative = account ? 'suspend' : 'remove'
  const action = flagged ? positive : negative
  const label = {
    suspend: m.admin_suspend,
    resume: m.admin_resume,
    restore: m.admin_restore,
    remove: m.admin_remove,
  }[action]()
  const ActionIcon = { suspend: LockIcon, resume: LockOpenIcon, remove: TrashIcon, restore: Undo2Icon }[action]
  const createdAt = useFormattedDate(entry.createdAt)
  const client = useQueryClient()

  const [confirming, setConfirming] = useState(false)
  const confirmation = {
    suspend: m.admin_confirm_suspend,
    resume: m.admin_confirm_resume,
    restore: m.admin_confirm_restore,
    remove: m.admin_confirm_remove,
  }[action]()

  const mutation = useMutation(
    orpc.admin.moderate.mutationOptions({
      onSuccess: async () => {
        await Promise.all(
          [orpc.admin.key(), orpc.comments.key()].map(async (queryKey) => client.invalidateQueries({ queryKey })),
        )
        setConfirming(false)
        onClose()
        toast.add({ type: 'success', title: m.admin_saved() })
      },
      onError: (error) => {
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_something_went_wrong()) })
      },
    }),
  )

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose()
      }}
    >
      <AdminDialogContent drawer title={account ? m.admin_user_info() : m.admin_comment_info()}>
        <div
          className={css({
            display: 'flex',
            gap: '3.5',
            alignItems: 'center',
            paddingBlock: '5.5',
            '@media (width < 701px)': { paddingTop: '2.5' },
          })}
        >
          <UserAvatar
            aria-hidden='true'
            name={name}
            id={user?.id}
            avatarSeed={user?.avatarSeed}
            author={user?.role === 'admin'}
            className={css({ borderRadius: 'xl', boxSize: '[3.3125rem]' })}
          />
          <div className={css({ minWidth: '0' })}>
            <strong
              dir='auto'
              className={css({
                display: 'block',
                fontSize: 'xl',
                fontWeight: '[580]',
                letterSpacing: 'heading',
                lineHeight: 'compact',
              })}
            >
              {name}
            </strong>
            <span
              dir='auto'
              className={css({ display: 'block', color: 'copy', fontSize: 'admin.sm', fontWeight: '[425]' })}
            >
              {user?.email}
            </span>
          </div>
        </div>

        {!account && entry.parentId && (
          <blockquote
            className={css({
              borderLeftWidth: '3px',
              marginBottom: '4',
              paddingInline: '4',
              color: 'copy',
              fontSize: 'admin.md',
            })}
          >
            <strong dir='auto' className={css({ display: 'block', marginBottom: '1.5', fontWeight: 'emphasis' })}>
              {m.admin_parent()} · {entry.parentName ?? m.common_labels_deleted_user()}
            </strong>
            {(entry.parentBody ?? '') || m.admin_deleted()}
          </blockquote>
        )}
        {!account && (
          <p
            dir='auto'
            className={css({ marginBottom: '6', fontSize: '[17px]', lineHeight: 'copy', whiteSpace: 'pre-wrap' })}
          >
            {entry.body || m.admin_deleted()}
          </p>
        )}

        <dl
          className={css({
            borderBlockWidth: '1px',
            marginBottom: '[1.5625rem]',
            marginTop: '2',
            paddingBlock: '3',
            fontSize: 'admin.md',
            '& dd': { maxWidth: '[66%]', fontWeight: '[490]', textAlign: 'right' },
            '& dt': { color: 'copy' },
            '& > div': {
              display: 'flex',
              gap: '5',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              paddingBlock: '2.5',
            },
          })}
        >
          <div>
            <dt>{account ? m.admin_uid() : m.admin_cid()}</dt>
            <dd>{entry.id}</dd>
          </div>
          <div>
            <dt>{account ? m.admin_users_table_role() : m.admin_comments_table_post()}</dt>
            <dd>{account ? role : (postTitle ?? entry.postSlug)}</dd>
          </div>
          <div>
            <dt>{m.admin_status()}</dt>
            <dd>
              <DirectoryStatus account={account} flagged={flagged} />
            </dd>
          </div>
          <div>
            <dt>{account ? m.admin_users_table_created_at() : m.admin_comments_table_created_at()}</dt>
            <dd>{createdAt ?? '—'}</dd>
          </div>
        </dl>

        <div
          className={css({
            display: 'flex',
            gap: '2.25',
            fontSize: 'admin.md',
            flexWrap: 'wrap',
            '& > *': {
              display: 'inline-flex',
              flex: 'auto',
              gap: '2.25',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 'control',
              borderWidth: '1px',
              minHeight: '[2.625rem]',
              paddingInline: '3.25',
              fontWeight: 'emphasis',
              backgroundColor: 'transparent',
              boxShadow: 'none',
            },
            '@media (hover: hover)': { '& > *:hover': { backgroundColor: 'sidebar-accent' } },
            '& a svg': { boxSize: '4.75' },
          })}
        >
          {account ? (
            <>
              <Button
                variant='outline'
                onClick={async () => {
                  await copyText(entry.email, m.common_copied())
                }}
              >
                <CopyIcon aria-hidden='true' />
                {m.admin_copy()}
              </Button>
              <Link to='/admin/comments' search={{ user: entry.id }}>
                <MessagesSquareIcon aria-hidden='true' />
                {m.admin_see_comments()}
              </Link>
            </>
          ) : (
            <>
              {entry.userId && (
                <Link to='/admin/users' search={{ open: entry.userId }}>
                  <UserIcon aria-hidden='true' />
                  {m.admin_see_user()}
                </Link>
              )}
              <Link
                to='/blog/$slug'
                params={{ slug: entry.postSlug }}
                target='_blank'
                rel='noreferrer'
                search={{ comment: entry.parentId ?? entry.id, reply: entry.parentId ? entry.id : undefined }}
              >
                <ArrowUpRightIcon aria-hidden='true' />
                {m.admin_see_post()}
              </Link>
            </>
          )}
        </div>

        {account && entry.role === 'admin' ? (
          <p
            className={css({
              display: 'flex',
              gap: '1.75',
              alignItems: 'center',
              marginBottom: '3.5',
              marginTop: '5.5',
              color: 'copy',
              fontSize: 'admin.sm',
              fontWeight: '[425]',
            })}
          >
            <LockIcon aria-hidden='true' className={css({ flexShrink: '0', boxSize: '4.75' })} />
            {m.admin_protected()}
          </p>
        ) : (
          (account || entry.body) && (
            <AlertDialog
              open={confirming}
              onOpenChange={(open, details) => {
                if (mutation.isPending) {
                  details.cancel()
                  return
                }
                setConfirming(open)
              }}
            >
              <AlertDialogTrigger
                render={
                  <Button
                    variant='outline'
                    data-flagged={flagged}
                    className={css({
                      gap: '2.25',
                      borderColor: 'border',
                      borderRadius: 'control',
                      width: 'full',
                      minHeight: '[2.625rem]',
                      marginBottom: '3.75',
                      marginTop: '5.5',
                      backgroundColor: 'transparent',
                      boxShadow: 'none',
                      _hover: { backgroundColor: 'sidebar-accent' },
                      '&[data-flagged=false]': { borderColor: 'signal/35', color: 'signal-ink' },
                    })}
                  />
                }
              >
                <ActionIcon aria-hidden='true' className={css({ boxSize: '4.75' })} />
                {label}
              </AlertDialogTrigger>
              <AlertDialogContent aria-busy={mutation.isPending}>
                <AlertDialogTitle>{confirmation}</AlertDialogTitle>
                <AlertDialogDescription className={css({ lineClamp: 4, overflowWrap: 'anywhere' })}>
                  {account ? entry.email : entry.body}
                </AlertDialogDescription>
                <AlertDialogFooter>
                  <AlertDialogCancel render={<Button variant='outline' disabled={mutation.isPending} />}>
                    {m.common_cancel()}
                  </AlertDialogCancel>
                  <AlertDialogAction
                    aria-busy={mutation.isPending}
                    disabled={mutation.isPending}
                    onClick={() => {
                      mutation.mutate({ id: entry.id, action })
                    }}
                  >
                    {mutation.isPending && <Spinner aria-hidden='true' />}
                    {label}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )
        )}
      </AdminDialogContent>
    </Dialog>
  )
}
