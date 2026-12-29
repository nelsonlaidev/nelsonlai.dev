import type { AccountSession } from './types'

import { Badge } from '@nelsonlaidev/ui/components/badge'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Card, CardContent } from '@nelsonlaidev/ui/components/card'
import { DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import { InfoPopover } from '@nelsonlaidev/ui/components/info-popover'
import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { createRange } from '@nelsonlaidev/utils'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Bowser from 'bowser'
import { BotIcon, InfoIcon, MonitorIcon, SmartphoneIcon, TabletIcon, TvIcon } from 'lucide-react'
import { useId, useMemo } from 'react'
import { useFormatter } from 'use-intl'

import { LoadingStatus } from '@/components/loading-status'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { useSignOut } from '@/features/auth/use-sign-out'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { getRequestErrorMessage } from '@/lib/get-request-error-message'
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
  const locations = useQuery(
    orpc.account.sessionLocations.queryOptions({
      queryKey: [
        ...orpc.account.sessionLocations.key(),
        { userId, sessions: query.data?.map((session) => session.id) },
      ],
      enabled: query.isSuccess && query.data.some((session) => session.ipAddress),
      meta: { errorHandledLocally: true },
      retry: false,
    }),
  )
  const mutation = useMutation(
    orpc.account.revokeSession.mutationOptions({
      onError: (error) => {
        toast.add({ type: 'error', title: getRequestErrorMessage(error, m.error_something_went_wrong()) })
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
    <section className='space-y-6' aria-labelledby='sessions-heading' aria-busy={isBusy}>
      <h2 id='sessions-heading' className='text-xl font-emphasis tracking-tight'>
        {m.account_active_sessions()}
      </h2>
      {requiresSignIn ? (
        <Card>
          <CardContent className='space-y-4'>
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
          <div className='space-y-4'>
            <p role='alert'>{getRequestErrorMessage(mutation.error ?? query.error, m.error_something_went_wrong())}</p>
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
        <div className='space-y-4'>
          <LoadingStatus />
          {createRange(3).map((index) => (
            <Skeleton key={index} className='h-32 w-full rounded-xl' />
          ))}
        </div>
      )}
      {!requiresSignIn && query.data?.length === 0 && (
        <Card className='py-12 text-center'>{m.account_no_active_sessions()}</Card>
      )}
      {!requiresSignIn && query.data && query.data.length > 0 && (
        <div className='space-y-4'>
          {query.data.map((session) => (
            <SessionCard
              key={session.id}
              session={{ ...session, location: locations.data?.[session.id] ?? session.location }}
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
  const descriptionId = useId()
  const parsed = useMemo(() => (session.userAgent ? Bowser.parse(session.userAgent) : undefined), [session.userAgent])
  const PlatformIcon = PLATFORM_ICONS[parsed?.platform.type ?? 'desktop'] ?? MonitorIcon
  const format = useFormatter()
  const lastActive =
    useFormattedDate(session.updatedAt, { formatName: 'long' }) ??
    format.dateTime(session.updatedAt, 'long', { timeZone: 'UTC' })

  return (
    <Card>
      <CardContent className='justify-between gap-4 wrap-anywhere sm:flex-row sm:items-start'>
        <div className='flex min-w-0 gap-4'>
          <div className='hidden size-12 shrink-0 items-center justify-center rounded-full bg-secondary md:flex'>
            <PlatformIcon aria-hidden='true' className='size-6' />
          </div>
          <div id={descriptionId} className='min-w-0 space-y-2'>
            <div className='flex flex-wrap items-center gap-2'>
              <h3 className='text-lg font-strong'>{parsed?.os.name ?? m.common_unknown()}</h3>
              {session.isCurrentSession && <Badge>{m.account_this_device()}</Badge>}
            </div>
            <div className='space-y-1 text-sm'>
              <p dir='auto'>
                {parsed?.browser.name ?? m.common_unknown()}{' '}
                {parsed?.browser.version && <span className='text-muted-foreground'>v{parsed.browser.version}</span>}
              </p>
              <div className='flex flex-wrap items-center gap-1.5 wrap-break-word'>
                {session.ipAddress ?? m.common_unknown()}{' '}
                {session.location && (
                  <div className='flex items-center gap-2'>
                    <span className='text-muted-foreground'>{session.location}</span>
                    <InfoPopover label={session.location} content={m.account_location_not_accurate()}>
                      <InfoIcon className='size-4 text-muted-foreground' aria-hidden='true' />
                    </InfoPopover>
                  </div>
                )}
              </div>
              <p>{lastActive}</p>
            </div>
          </div>
        </div>
        <Button
          variant='destructive'
          size='sm'
          aria-describedby={descriptionId}
          onClick={onRevoke}
          aria-busy={isRevoking}
          disabled={disabled}
        >
          {isRevoking && <Spinner data-icon='inline-start' aria-hidden='true' />}
          {m.account_revoke_session()}
        </Button>
      </CardContent>
    </Card>
  )
}
