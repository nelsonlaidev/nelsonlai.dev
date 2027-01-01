import { Field, FieldContent, FieldDescription, FieldLabel } from '@nelsonlaidev/ui/components/field'
import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'
import { Switch } from '@nelsonlaidev/ui/components/switch'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useId } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { QueryErrorMessage } from '@/components/query-error-message'
import { getRequestErrorMessage } from '@/lib/get-request-error-message'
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
  const options = orpc.notifications.getEmailPreferences.queryOptions({
    queryKey: [...orpc.notifications.getEmailPreferences.key(), { userId }],
  })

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
          title: getRequestErrorMessage(error, m.error_update_notification_settings_failed()),
        })
      },
    }),
  )

  if (query.isLoadingError) {
    return <QueryErrorMessage role='alert' query={query} message={m.error_failed_to_load_settings()} />
  }

  return (
    <section className='space-y-4 wrap-anywhere' aria-busy={saving}>
      <h2 className='border-b pb-4 text-lg font-[565] tracking-tight'>{m.settings_email_notifications()}</h2>
      {query.isPending ? (
        <Skeleton className='h-20 w-full'>
          <LoadingStatus />
        </Skeleton>
      ) : (
        <Field orientation='horizontal' className='items-start gap-5 py-1'>
          <FieldContent>
            <FieldLabel htmlFor={inputId}>{m.settings_comment_replies()}</FieldLabel>
            <FieldDescription id={descriptionId}>{m.settings_comment_replies_description()}</FieldDescription>
          </FieldContent>
          <Switch
            id={inputId}
            name='commentRepliesEnabled'
            className='mt-0.5 shrink-0'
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
