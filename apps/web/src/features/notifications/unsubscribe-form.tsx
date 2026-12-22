import { Button } from '@detent/ui/components/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@detent/ui/components/card'
import { Skeleton } from '@detent/ui/components/skeleton'
import { Spinner } from '@detent/ui/components/spinner'
import { ORPCError } from '@orpc/client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { LoadingStatus } from '@/components/loading-status'
import { QueryErrorMessage } from '@/components/query-error-message'
import { CommentMarkdown } from '@/features/comments/comment-markdown'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

type UnsubscribeFormProps = {
  token?: string
}

export function UnsubscribeForm(props: UnsubscribeFormProps) {
  const { token } = props
  const queryClient = useQueryClient()
  const options = orpc.notifications.inspectUnsubscribe.queryOptions({
    input: { token: token ?? '' },
    enabled: Boolean(token),
    retry: false,
    gcTime: 0,
  })
  const query = useQuery(options)
  const mutation = useMutation(
    orpc.notifications.unsubscribeFromCommentReplies.mutationOptions({
      onSuccess: (_data, input) => {
        const queryKey = orpc.notifications.inspectUnsubscribe.queryKey({ input })
        queryClient.setQueryData(queryKey, (previous) => (previous ? { ...previous, isUnsubscribed: true } : previous))
      },
    }),
  )

  const { data } = query
  const isInvalid =
    !token ||
    [query.error, mutation.error].some(
      (error) => error instanceof ORPCError && (error.code === 'BAD_REQUEST' || error.code === 'NOT_FOUND'),
    )
  const isLoading = Boolean(token) && query.isPending

  let title = m.unsubscribe_unsubscribe_from_this_comment()
  let description = m.unsubscribe_stop_receiving_email_notifications()
  let content: React.ReactNode

  if (isInvalid) {
    title = m.unsubscribe_invalid_unsubscribe_link()
    description = m.unsubscribe_invalid_link_description()
    content = null
  } else if (query.isLoadingError) {
    content = (
      <CardContent className='px-0'>
        <QueryErrorMessage
          role='alert'
          query={query}
          message={m.error_something_went_wrong()}
          className='justify-center'
        />
      </CardContent>
    )
  } else if (data?.isUnsubscribed) {
    title = m.unsubscribe_you_have_been_unsubscribed()
    description = m.unsubscribe_unsubscribed_description()
    content = null
  } else if (data) {
    content = (
      <CardContent className='gap-6 border-t px-0 pt-6'>
        <blockquote aria-label={m.common_labels_comment()} dir='auto' className='border-s-2 ps-4'>
          <CommentMarkdown className='ml-0 py-0 text-base'>
            {data.comment ?? m.blog_comments_this_comment_has_been_deleted()}
          </CommentMarkdown>
        </blockquote>
        <div className='space-y-3'>
          <Button
            disabled={mutation.isPending}
            className='w-full'
            onClick={() => {
              if (token && !mutation.isPending) mutation.mutate({ token })
            }}
          >
            {mutation.isPending && <Spinner aria-hidden='true' data-icon='inline-start' />}
            {m.common_labels_unsubscribe()}
          </Button>
          <p className='text-center text-xs text-balance text-muted-foreground'>
            <span className='sr-only'>{m.unsubscribe_you_are_unsubscribing_as({ email: data.userEmail })}</span>
            <span aria-hidden='true'>{data.userEmail}</span>
          </p>
        </div>
      </CardContent>
    )
  }

  return (
    <div className='mx-auto grid min-h-[70svh] max-w-lg content-center px-6 py-16 wrap-anywhere'>
      {isLoading ? (
        <Skeleton aria-busy='true' className='h-80 w-full rounded-xl'>
          <LoadingStatus />
        </Skeleton>
      ) : (
        <Card className='mx-auto w-full max-w-160 bg-panel p-6 sm:p-8' aria-busy={mutation.isPending}>
          <CardHeader className='gap-2 px-0 text-center' aria-live='polite'>
            <CardTitle className='text-[1.85rem]/[1.22] font-[570] tracking-[-.04em] in-[:is(:lang(zh),:lang(ja))]:tracking-normal'>
              <h1>{title}</h1>
            </CardTitle>
            {description && (
              <CardDescription className='mx-auto max-w-[34ch] text-base/normal text-balance text-link'>
                {description}
              </CardDescription>
            )}
          </CardHeader>
          {content}
          {!isInvalid && mutation.isError && (
            <CardContent className='px-0'>
              <p role='alert'>{getMutationErrorMessage(mutation.error, m.error_something_went_wrong())}</p>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  )
}
