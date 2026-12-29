import { authClient } from '@nelsonlaidev/auth/client'
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@nelsonlaidev/ui/components/dropdown-menu'
import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'
import { Link } from '@tanstack/react-router'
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
  } & ({ onSettings?: () => void; onMobileSignIn?: never } | { onMobileSignIn: () => void; onSettings?: never }),
) {
  const { onSettings, onMobileSignIn, onProfile } = props
  const { data: session, isPending } = authClient.useSession()
  const { isSigningOut, signOut } = useSignOut()

  if (isPending) {
    return (
      <Skeleton className='h-9 w-16'>
        <LoadingStatus />
      </Skeleton>
    )
  }

  const user = session?.user
  const accountLabel = user ? `${m.common_labels_account()} · ${user.name}` : undefined
  const avatar = user && (
    <UserAvatar
      aria-hidden='true'
      id={user.id}
      name={user.name}
      avatarSeed={user.avatarSeed}
      author={user.role === 'admin'}
    />
  )

  if (onMobileSignIn) {
    return (
      <button
        type='button'
        aria-haspopup='dialog'
        aria-label={accountLabel}
        className={
          user
            ? 'p-1'
            : cn(
                'min-h-[2.8rem] rounded-[10px] bg-foreground px-[.65rem] py-2.25 text-body font-medium text-background hover:underline hover:underline-offset-4',
                'max-[371px]:px-[.45rem] max-[371px]:leading-[1.15]',
              )
        }
        onClick={user ? onProfile : onMobileSignIn}
      >
        {avatar ?? m.common_sign_in()}
      </button>
    )
  }

  if (!user) {
    return (
      <DialogTrigger handle={signInDialogHandle} render={<Button type='button' variant='ghost' size='sm' />}>
        {m.common_sign_in()}
      </DialogTrigger>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className='block p-1' aria-label={accountLabel}>
        {avatar}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        sideOffset={8.8}
        className={cn(
          'max-h-[min(var(--available-height),100dvh-var(--bar)-1rem)] w-68 max-w-[94vw] rounded-panel',
          '**:data-[slot=dropdown-menu-item]:min-h-[2.7rem] **:data-[slot=dropdown-menu-item]:gap-[.8rem] **:data-[slot=dropdown-menu-item]:px-3 **:data-[slot=dropdown-menu-item]:text-body **:data-[slot=dropdown-menu-item]:font-[480] [&_[role=menuitem]_svg]:size-4.25',
          'motion-safe:data-open:animate-[control-tip_var(--control)_var(--ease-detent)]! motion-safe:data-closed:animate-none!',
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
