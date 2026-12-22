import { authClient } from '@detent/auth/client'
import { Button } from '@detent/ui/components/button'
import { DialogTrigger } from '@detent/ui/components/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@detent/ui/components/dropdown-menu'
import { Skeleton } from '@detent/ui/components/skeleton'
import { Link } from '@tanstack/react-router'
import { cn } from 'cn'
import { LogOutIcon, SettingsIcon, ShieldIcon, UserIcon } from 'lucide-react'

import { LoadingStatus } from '@/components/loading-status'
import { UserAvatar } from '@/components/user-avatar'
import { m } from '@/paraglide/messages'
import { LocaleSwitcher } from '@/routes/_main/-components/locale-switcher'

import { signInDialogHandle } from './sign-in-dialog'
import { useSignOut } from './use-sign-out'

export function UserMenu(
  props: {
    onProfile: () => void
  } & (
    | { onSettings?: () => void; onMobileAccount?: never }
    | { onMobileAccount: (open: () => void) => void; onSettings?: never }
  ),
) {
  const { onSettings, onMobileAccount, onProfile } = props
  const { data: session, isPending } = authClient.useSession()
  const { isSigningOut, signOut } = useSignOut()

  if (onMobileAccount || isPending || !session) {
    if (isPending)
      return (
        <Skeleton className='h-9 w-16'>
          <LoadingStatus />
        </Skeleton>
      )
    return onMobileAccount ? (
      <button
        type='button'
        aria-haspopup='dialog'
        aria-label={session ? `${m.common_labels_account()} · ${session.user.name}` : undefined}
        className={
          session
            ? 'p-1'
            : cn(
                'min-h-[2.8rem] rounded-[10px] bg-foreground px-[.65rem] py-2.25 text-[.95rem] font-medium text-background hover:underline hover:underline-offset-4',
                'max-[371px]:px-[.45rem] max-[371px]:leading-[1.15]',
              )
        }
        onClick={() => {
          onMobileAccount(() => {
            if (session) onProfile()
            else signInDialogHandle.open(null)
          })
        }}
      >
        {session ? (
          <UserAvatar
            aria-hidden='true'
            id={session.user.id}
            name={session.user.name}
            avatarSeed={session.user.avatarSeed}
            author={session.user.role === 'admin'}
          />
        ) : (
          m.common_sign_in()
        )}
      </button>
    ) : (
      <DialogTrigger handle={signInDialogHandle} render={<Button type='button' variant='ghost' size='sm' />}>
        {m.common_sign_in()}
      </DialogTrigger>
    )
  }

  const { user } = session

  const avatar = (
    <UserAvatar
      aria-hidden='true'
      id={user.id}
      name={user.name}
      avatarSeed={user.avatarSeed}
      author={user.role === 'admin'}
    />
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className='block p-1' aria-label={`${m.common_labels_account()} · ${user.name}`}>
        {avatar}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        sideOffset={8.8}
        className={cn(
          'max-h-[min(var(--available-height),100dvh-var(--bar)-1rem)] w-68 max-w-[94vw] rounded-[14px]',
          '**:data-[slot=dropdown-menu-item]:min-h-[2.7rem] **:data-[slot=dropdown-menu-item]:gap-[.8rem] **:data-[slot=dropdown-menu-item]:px-3 **:data-[slot=dropdown-menu-item]:text-[.95rem] **:data-[slot=dropdown-menu-item]:font-[480] [&_[role=menuitem]_svg]:size-4.25',
          'shadow-[0_16px_36px_#0001,0_3px_5px_#0000000a] motion-safe:data-open:animate-[control-tip_var(--small)_var(--motion-out)]! motion-safe:data-closed:animate-none!',
        )}
      >
        <div className='mb-[.35rem] flex items-center gap-2.75 border-b px-3 pt-[.85rem] pb-4 *:data-[slot=avatar]:size-10'>
          {avatar}
          <div className='min-w-0'>
            <strong className='block truncate'>{user.name}</strong>
            <small className='block truncate text-[.81rem]/[1.5] font-[420] text-muted-foreground'>{user.email}</small>
          </div>
        </div>

        <DropdownMenuGroup>
          <DropdownMenuItem onClick={onProfile}>
            <UserIcon aria-hidden='true' />
            {m.account_profile()}
          </DropdownMenuItem>
          {onSettings && (
            <DropdownMenuItem onClick={onSettings}>
              <SettingsIcon aria-hidden='true' />
              {m.common_labels_settings()}
            </DropdownMenuItem>
          )}
          <LocaleSwitcher />
          {user.role === 'admin' && (
            <DropdownMenuItem render={<Link to='/admin' />}>
              <ShieldIcon aria-hidden='true' />
              {m.common_labels_admin()}
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator className='mx-2.5 my-0.5' />
        <DropdownMenuGroup>
          <DropdownMenuItem
            disabled={isSigningOut}
            onClick={() => {
              void signOut()
            }}
          >
            <LogOutIcon aria-hidden='true' />
            {m.common_sign_out()}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
