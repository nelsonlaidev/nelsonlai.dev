import { Button } from '@detent/ui/components/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@detent/ui/components/card'
import { Skeleton } from '@detent/ui/components/skeleton'
import { Spinner } from '@detent/ui/components/spinner'
import { css } from '@detent/ui/css'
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
      <CardContent className={css({ paddingInline: '0' })}>
        <QueryErrorMessage
          role='alert'
          query={query}
          message={m.error_something_went_wrong()}
          className={css({ justifyContent: 'center' })}
        />
      </CardContent>
    )
  } else if (data?.isUnsubscribed) {
    title = m.unsubscribe_you_have_been_unsubscribed()
    description = m.unsubscribe_unsubscribed_description()
    content = null
  } else if (data) {
    content = (
      <CardContent className={css({ gap: '6', borderTopWidth: '1px', paddingInline: '0', paddingTop: '6' })}>
        <blockquote
          aria-label={m.common_labels_comment()}
          dir='auto'
          className={css({ borderInlineStartWidth: '2px', paddingInlineStart: '4' })}
        >
          <CommentMarkdown className={css({ marginLeft: '0', paddingBlock: '0', fontSize: 'md' })}>
            {data.comment ?? m.blog_comments_this_comment_has_been_deleted()}
          </CommentMarkdown>
        </blockquote>
        <div className={css({ '& > :where(:not(:last-child))': { marginBlockEnd: '3' } })}>
          <Button
            disabled={mutation.isPending}
            className={css({ width: 'full' })}
            onClick={() => {
              if (token && !mutation.isPending) mutation.mutate({ token })
            }}
          >
            {mutation.isPending && <Spinner aria-hidden='true' data-icon='inline-start' />}
            {m.common_labels_unsubscribe()}
          </Button>
          <p
            className={css({
              color: 'muted-foreground',
              textWrap: 'balance',
              fontSize: 'xs',
              lineHeight: 'xs',
              textAlign: 'center',
            })}
          >
            <span className={css({ srOnly: true })}>
              {m.unsubscribe_you_are_unsubscribing_as({ email: data.userEmail })}
            </span>
            <span aria-hidden='true'>{data.userEmail}</span>
          </p>
        </div>
      </CardContent>
    )
  }

  return (
    <div
      className={css({
        display: 'grid',
        alignContent: 'center',
        maxWidth: 'lg',
        minHeight: '[70svh]',
        marginInline: 'auto',
        paddingInline: '6',
        paddingBlock: '16',
        overflowWrap: 'anywhere',
      })}
    >
      {isLoading ? (
        <Skeleton aria-busy='true' className={css({ borderRadius: 'xl', width: 'full', height: '80' })}>
          <LoadingStatus />
        </Skeleton>
      ) : (
        <Card
          className={css({
            maxWidth: '[40rem]',
            width: 'full',
            marginInline: 'auto',
            padding: '6',
            backgroundColor: 'panel',
            sm: { padding: '8' },
          })}
          aria-busy={mutation.isPending}
        >
          <CardHeader className={css({ gap: '2', paddingInline: '0', textAlign: 'center' })} aria-live='polite'>
            <CardTitle
              className={css({
                fontSize: '[1.85rem]',
                fontWeight: 'heading',
                letterSpacing: 'heading',
                lineHeight: 'heading',
                _cjk: { letterSpacing: 'normal' },
              })}
            >
              <h1>{title}</h1>
            </CardTitle>
            {description && (
              <CardDescription
                className={css({
                  maxWidth: '[34ch]',
                  marginInline: 'auto',
                  color: 'copy',
                  textWrap: 'balance',
                  fontSize: 'md',
                  lineHeight: 'body',
                })}
              >
                {description}
              </CardDescription>
            )}
          </CardHeader>
          {content}
          {!isInvalid && mutation.isError && (
            <CardContent className={css({ paddingInline: '0' })}>
              <p role='alert'>{getMutationErrorMessage(mutation.error, m.error_something_went_wrong())}</p>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  )
}
