import type { AccountSession } from './types'

import { Badge } from '@detent/ui/components/badge'
import { Button } from '@detent/ui/components/button'
import { Card, CardContent } from '@detent/ui/components/card'
import { DialogTrigger } from '@detent/ui/components/dialog'
import { InfoPopover } from '@detent/ui/components/info-popover'
import { Skeleton } from '@detent/ui/components/skeleton'
import { Spinner } from '@detent/ui/components/spinner'
import { toast } from '@detent/ui/components/toast'
import { css } from '@detent/ui/css'
import { createRange } from '@detent/utils'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Bowser from 'bowser'
import { BotIcon, InfoIcon, MonitorIcon, SmartphoneIcon, TabletIcon, TvIcon } from 'lucide-react'
import { useMemo } from 'react'
import { useFormatter } from 'use-intl'

import { LoadingStatus } from '@/components/loading-status'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { useSignOut } from '@/features/auth/use-sign-out'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { accountSessionsQueryOptions, requiresSessionSignIn } from './account.queries'

type ActiveSessionsProps = {
  userId: string
}

export function ActiveSessions(props: ActiveSessionsProps) {
  const { userId } = props
  const queryClient = useQueryClient()
  const { isSigningOut, signOut } = useSignOut({ reason: 'session-revoked' })
  const options = accountSessionsQueryOptions(userId)
  const query = useQuery(options)
  const mutation = useMutation(
    orpc.account.revokeSession.mutationOptions({
      onError: (error) => {
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_something_went_wrong()) })
      },
      onSuccess: async () => {
        toast.add({ type: 'success', title: m.success_session_revoked() })
        await queryClient.invalidateQueries({ queryKey: options.queryKey })
      },
    }),
  )
  const isBusy = query.isPending || mutation.isPending || isSigningOut
  const requiresSignIn = requiresSessionSignIn(query.error) || requiresSessionSignIn(mutation.error)

  return (
    <section
      className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '6' } })}
      aria-labelledby='sessions-heading'
      aria-busy={isBusy}
    >
      <h2
        id='sessions-heading'
        className={css({ fontSize: 'xl', fontWeight: 'emphasis', letterSpacing: 'tight', lineHeight: 'xl' })}
      >
        {m.account_active_sessions()}
      </h2>
      {requiresSignIn ? (
        <Card>
          <CardContent className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
            <p role='alert'>{m.account_sessions_sign_in_required()}</p>
            <DialogTrigger
              onClick={() => {
                mutation.reset()
              }}
              handle={signInDialogHandle}
              render={<Button variant='outline' />}
            >
              {m.common_sign_in()}
            </DialogTrigger>
          </CardContent>
        </Card>
      ) : (
        (query.isError || mutation.isError) && (
          <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
            <p role='alert'>{getMutationErrorMessage(mutation.error ?? query.error, m.error_something_went_wrong())}</p>
            {query.isError && (
              <Button
                variant='outline'
                disabled={query.isFetching}
                onClick={() => {
                  mutation.reset()
                  void query.refetch()
                }}
              >
                {query.isFetching && <Spinner data-icon='inline-start' aria-hidden='true' />}
                {m.common_retry()}
              </Button>
            )}
          </div>
        )
      )}
      {!requiresSignIn && query.isPending && (
        <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
          <LoadingStatus />
          {createRange(3).map((index) => (
            <Skeleton key={index} className={css({ borderRadius: 'xl', width: 'full', height: '32' })} />
          ))}
        </div>
      )}
      {!requiresSignIn && query.data?.length === 0 && (
        <Card className={css({ paddingBlock: '12', textAlign: 'center' })}>{m.account_no_active_sessions()}</Card>
      )}
      {!requiresSignIn && query.data && query.data.length > 0 && (
        <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}>
          {query.data.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              isRevoking={
                (isSigningOut && session.isCurrentSession) ||
                (mutation.isPending && mutation.variables.id === session.id)
              }
              disabled={isBusy}
              onRevoke={() => {
                if (isBusy) return
                if (session.isCurrentSession) {
                  void signOut()
                } else {
                  mutation.mutate({ id: session.id })
                }
              }}
            />
          ))}
        </div>
      )}
    </section>
  )
}

const PLATFORM_ICONS: Record<string, typeof MonitorIcon | undefined> = {
  bot: BotIcon,
  desktop: MonitorIcon,
  mobile: SmartphoneIcon,
  tablet: TabletIcon,
  tv: TvIcon,
}

type SessionCardProps = {
  session: AccountSession
  isRevoking: boolean
  disabled: boolean
  onRevoke: () => void
}

function SessionCard(props: SessionCardProps) {
  const { session, isRevoking, disabled, onRevoke } = props
  const parsed = useMemo(() => (session.userAgent ? Bowser.parse(session.userAgent) : undefined), [session.userAgent])
  const PlatformIcon = PLATFORM_ICONS[parsed?.platform.type ?? 'desktop'] ?? MonitorIcon
  const format = useFormatter()
  const lastActive =
    useFormattedDate(session.updatedAt, { formatName: 'long' }) ??
    format.dateTime(session.updatedAt, 'long', { timeZone: 'UTC' })

  return (
    <Card>
      <CardContent
        className={css({
          gap: '4',
          justifyContent: 'space-between',
          overflowWrap: 'anywhere',
          sm: { alignItems: 'flex-start', flexDirection: 'row' },
        })}
      >
        <div className={css({ display: 'flex', gap: '4', minWidth: '0' })}>
          <div
            className={css({
              display: 'none',
              alignItems: 'center',
              flexShrink: '0',
              justifyContent: 'center',
              borderRadius: 'full',
              boxSize: '12',
              backgroundColor: 'secondary',
              md: { display: 'flex' },
            })}
          >
            <PlatformIcon aria-hidden='true' className={css({ boxSize: '6' })} />
          </div>
          <div className={css({ minWidth: '0', '& > :where(:not(:last-child))': { marginBlockEnd: '2' } })}>
            <div className={css({ display: 'flex', gap: '2', alignItems: 'center', flexWrap: 'wrap' })}>
              <h3 className={css({ fontSize: 'lg', fontWeight: 'strong', lineHeight: 'lg' })}>
                {parsed?.os.name ?? m.common_unknown()}
              </h3>
              {session.isCurrentSession && <Badge>{m.account_this_device()}</Badge>}
            </div>
            <div
              className={css({
                fontSize: 'sm',
                lineHeight: 'sm',
                '& > :where(:not(:last-child))': { marginBlockEnd: '1' },
              })}
            >
              <p dir='auto'>
                {parsed?.browser.name ?? m.common_unknown()}{' '}
                {parsed?.browser.version && (
                  <span className={css({ color: 'muted-foreground' })}>v{parsed.browser.version}</span>
                )}
              </p>
              <div
                className={css({
                  display: 'flex',
                  gap: '1.5',
                  alignItems: 'center',
                  overflowWrap: 'break-word',
                  flexWrap: 'wrap',
                })}
              >
                {session.ipAddress ?? m.common_unknown()}{' '}
                {session.location && (
                  <div className={css({ display: 'flex', gap: '2', alignItems: 'center' })}>
                    <span className={css({ color: 'muted-foreground' })}>{session.location}</span>
                    <InfoPopover label={session.location} content={m.account_location_not_accurate()}>
                      <InfoIcon className={css({ boxSize: '4', color: 'muted-foreground' })} aria-hidden='true' />
                    </InfoPopover>
                  </div>
                )}
              </div>
              <p>{lastActive}</p>
            </div>
          </div>
        </div>
        <Button variant='destructive' size='sm' onClick={onRevoke} aria-busy={isRevoking} disabled={disabled}>
          {isRevoking && <Spinner data-icon='inline-start' aria-hidden='true' />}
          {m.account_revoke_session()}
        </Button>
      </CardContent>
    </Card>
  )
}
