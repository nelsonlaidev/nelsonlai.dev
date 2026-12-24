import { Field, FieldContent, FieldDescription, FieldLabel } from '@detent/ui/components/field'
import { Skeleton } from '@detent/ui/components/skeleton'
import { Switch } from '@detent/ui/components/switch'
import { toast } from '@detent/ui/components/toast'
import { css } from '@detent/ui/css'
import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useId } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { QueryErrorMessage } from '@/components/query-error-message'
import { emailPreferencesQueryOptions } from '@/features/notifications/notifications.queries'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

type NotificationSettingsProps = {
  userId: string
}

export function NotificationSettings(props: NotificationSettingsProps) {
  const { userId } = props
  const inputId = useId()
  const descriptionId = `${inputId}-description`
  const queryClient = useQueryClient()
  const options = emailPreferencesQueryOptions(userId)

  // Keep the pending choice visible if the panel is closed and reopened mid-request.
  const saving = useIsMutating({ mutationKey: options.queryKey }) > 0
  const query = useQuery({ ...options, enabled: !saving })
  const mutation = useMutation(
    orpc.notifications.setEmailPreferences.mutationOptions({
      mutationKey: options.queryKey,
      onMutate: async (input) => {
        await queryClient.cancelQueries({ queryKey: options.queryKey })
        const previous = queryClient.getQueryData(options.queryKey)

        queryClient.setQueryData(options.queryKey, input)

        return previous
      },
      onSuccess: () => {
        toast.add({ type: 'success', title: m.success_settings_updated() })
      },
      onError: (error, _input, previous) => {
        if (previous) queryClient.setQueryData(options.queryKey, previous)

        toast.add({
          type: 'error',
          title: getMutationErrorMessage(error, m.error_update_notification_settings_failed()),
        })
      },
    }),
  )

  if (query.isLoadingError) {
    return <QueryErrorMessage role='alert' query={query} message={m.error_failed_to_load_settings()} />
  }

  return (
    <section
      className={css({ overflowWrap: 'anywhere', '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })}
      aria-busy={saving}
    >
      <h2
        className={css({
          borderBottomWidth: '1px',
          paddingBottom: '4',
          fontSize: 'lg',
          fontWeight: '[565]',
          letterSpacing: 'tight',
          lineHeight: 'lg',
        })}
      >
        {m.settings_email_notifications()}
      </h2>
      {query.isPending ? (
        <Skeleton className={css({ width: 'full', height: '20' })}>
          <LoadingStatus />
        </Skeleton>
      ) : (
        <Field orientation='horizontal' className={css({ gap: '5', alignItems: 'flex-start', paddingBlock: '1' })}>
          <FieldContent>
            <FieldLabel htmlFor={inputId}>{m.settings_comment_replies()}</FieldLabel>
            <FieldDescription id={descriptionId}>{m.settings_comment_replies_description()}</FieldDescription>
          </FieldContent>
          <Switch
            id={inputId}
            name='commentRepliesEnabled'
            className={css({ flexShrink: '0', marginTop: '0.5' })}
            checked={query.data.commentRepliesEnabled}
            onCheckedChange={(commentRepliesEnabled) => {
              mutation.mutate({ commentRepliesEnabled })
            }}
            aria-describedby={descriptionId}
            disabled={saving}
          />
        </Field>
      )}
    </section>
  )
}
