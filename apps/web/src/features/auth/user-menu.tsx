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
import { css } from '@detent/ui/css'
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
        <Skeleton className={css({ width: '16', height: '9' })}>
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
            ? css({ padding: '1' })
            : css({
                borderRadius: '[10px]',
                minHeight: '[2.8rem]',
                paddingInline: '[.65rem]',
                paddingBlock: '2.25',
                color: 'background',
                fontSize: '[.95rem]',
                fontWeight: 'medium',
                backgroundColor: 'foreground',
                _hover: { textUnderlineOffset: '4px', textDecorationLine: 'underline' },
                '@media (width < 371px)': { paddingInline: '[.45rem]', lineHeight: '[1.15]' },
              })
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
      <DropdownMenuTrigger
        className={css({ display: 'block', padding: '1' })}
        aria-label={`${m.common_labels_account()} · ${user.name}`}
      >
        {avatar}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        sideOffset={8.8}
        className={css({
          borderRadius: 'panel',
          maxWidth: '[94vw]',
          width: '[17rem]',
          maxHeight: '[min(var(--available-height), 100dvh - var(--bar) - 1rem)]',
          '& [data-slot=dropdown-menu-item]': {
            gap: '[.8rem]',
            minHeight: '[2.7rem]',
            paddingInline: '3',
            fontSize: '[.95rem]',
            fontWeight: '[480]',
          },
          _motionSafe: {
            _closed: { animation: '[none]' },
            _open: { animation: '[control-tip var(--small) var(--motion-out)]' },
          },
        })}
      >
        <div
          className={css({
            display: 'flex',
            gap: '2.75',
            alignItems: 'center',
            borderBottomWidth: '1px',
            marginBottom: '[.35rem]',
            paddingInline: '3',
            paddingBottom: '4',
            paddingTop: '[.85rem]',
            '& > [data-slot=avatar]': { boxSize: '10' },
          })}
        >
          {avatar}
          <div className={css({ minWidth: '0' })}>
            <strong className={css({ display: 'block', truncate: true })}>{user.name}</strong>
            <small
              className={css({
                display: 'block',
                color: 'muted-foreground',
                fontSize: '[.81rem]',
                fontWeight: '[420]',
                lineHeight: '[1.5]',
                truncate: true,
              })}
            >
              {user.email}
            </small>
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
        <DropdownMenuSeparator className={css({ marginInline: '2.5', marginBlock: '0.5' })} />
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
