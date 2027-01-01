import type { DirectoryEntry } from './types'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@nelsonlaidev/ui/components/alert-dialog'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Sheet, SheetContent, SheetTitle } from '@nelsonlaidev/ui/components/sheet'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { toast } from '@nelsonlaidev/ui/components/toast'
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
import { getCommentLinkParams } from '@/lib/get-comment-link-params'
import { getRequestErrorMessage } from '@/lib/get-request-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { DirectoryStatus } from './directory-status'

const moderationActions = {
  suspend: { label: m.admin_suspend, confirmation: m.admin_confirm_suspend, icon: LockIcon },
  resume: { label: m.admin_resume, confirmation: m.admin_confirm_resume, icon: LockOpenIcon },
  remove: { label: m.admin_remove, confirmation: m.admin_confirm_remove, icon: TrashIcon },
  restore: { label: m.admin_restore, confirmation: m.admin_confirm_restore, icon: Undo2Icon },
} as const

type DirectoryDetailsProps = {
  entry: DirectoryEntry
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
  const accountAction = flagged ? 'resume' : 'suspend'
  const commentAction = flagged ? 'restore' : 'remove'
  const action = account ? accountAction : commentAction
  const { label, confirmation, icon: ActionIcon } = moderationActions[action]
  const createdAt = useFormattedDate(entry.createdAt)
  const client = useQueryClient()

  const [open, setOpen] = useState(true)
  const [confirming, setConfirming] = useState(false)

  const mutation = useMutation(
    orpc.admin.moderate.mutationOptions({
      onSuccess: async () => {
        await Promise.all([
          client.invalidateQueries({ queryKey: orpc.admin.key() }),
          client.invalidateQueries({ queryKey: orpc.comments.key() }),
        ])
        setConfirming(false)
        setOpen(false)
        toast.add({ type: 'success', title: m.admin_saved() })
      },
      onError: (error) => {
        toast.add({ type: 'error', title: getRequestErrorMessage(error, m.error_something_went_wrong()) })
      },
    }),
  )

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!mutation.isPending) setOpen(nextOpen)
      }}
      onOpenChangeComplete={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <SheetContent
        id='directory-detail'
        side='right'
        className='block bg-background p-5.5 text-admin-lg leading-compact tracking-interface wrap-anywhere text-foreground data-[side=right]:w-[min(100%,29.0625rem)] sm:data-[side=right]:max-w-none'
      >
        <SheetTitle className='mb-3.75 min-h-9 pr-10 text-[22px] leading-9 font-[610] tracking-[-.048em]'>
          {account ? m.admin_user_info() : m.admin_comment_info()}
        </SheetTitle>
        <div className='flex items-center gap-3.5 py-5.5 max-[701px]:pt-2.5'>
          <UserAvatar
            aria-hidden='true'
            name={name}
            id={user?.id}
            avatarSeed={user?.avatarSeed}
            author={user?.role === 'admin'}
            className='size-13.25 rounded-xl'
          />
          <div className='min-w-0'>
            <strong dir='auto' className='block text-xl leading-compact font-[580] tracking-heading'>
              {name}
            </strong>
            <span dir='auto' className='block text-admin-sm font-[425] text-copy'>
              {user?.email}
            </span>
          </div>
        </div>

        {!account && entry.parentId && (
          <blockquote className='mb-4 border-l-3 px-4 text-admin-md text-copy'>
            <strong dir='auto' className='mb-1.5 block font-emphasis'>
              {m.admin_parent()} · {entry.parentName ?? m.common_labels_deleted_user()}
            </strong>
            {(entry.parentBody ?? '') || m.admin_deleted()}
          </blockquote>
        )}
        {!account && (
          <p dir='auto' className='mb-6 text-[17px] leading-copy whitespace-pre-wrap'>
            {entry.body || m.admin_deleted()}
          </p>
        )}

        <dl className='mt-2 mb-6.25 border-y py-3 text-admin-md [&_dd]:max-w-[66%] [&_dd]:text-right [&_dd]:font-[490] [&_dt]:text-copy [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-5 [&>div]:py-2.5'>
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

        <div className='flex flex-wrap gap-2.25 text-admin-md *:inline-flex *:min-h-10.5 *:flex-auto *:items-center *:justify-center *:gap-2.25 *:rounded-control *:border *:bg-transparent *:px-3.25 *:font-emphasis *:shadow-none *:hover:bg-sidebar-accent [&_svg]:size-4.75'>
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
                search={getCommentLinkParams(entry)}
              >
                <ArrowUpRightIcon aria-hidden='true' />
                {m.admin_see_post()}
              </Link>
            </>
          )}
        </div>

        {account && entry.role === 'admin' ? (
          <p className='mt-5.5 mb-3.5 flex items-center gap-1.75 text-admin-sm font-[425] text-copy'>
            <LockIcon aria-hidden='true' className='size-4.75 shrink-0' />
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
                    className='mt-5.5 mb-3.75 min-h-10.5 w-full gap-2.25 rounded-control border-border bg-transparent shadow-none hover:bg-sidebar-accent data-[flagged=false]:border-signal/35 data-[flagged=false]:text-signal-ink'
                  />
                }
              >
                <ActionIcon aria-hidden='true' className='size-4.75' />
                {label()}
              </AlertDialogTrigger>
              <AlertDialogContent aria-busy={mutation.isPending}>
                <AlertDialogTitle>{confirmation()}</AlertDialogTitle>
                <AlertDialogDescription className='line-clamp-4 wrap-anywhere'>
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
                    {label()}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )
        )}
      </SheetContent>
    </Sheet>
  )
}
