import { COMMENT_MAX_LENGTH, CreateCommentInputSchema } from '@detent/api/schema/comments'
import { authClient } from '@detent/auth/client'
import { Button } from '@detent/ui/components/button'
import { DialogTrigger } from '@detent/ui/components/dialog'
import { Field, FieldError, FieldLabel } from '@detent/ui/components/field'
import { InputGroup } from '@detent/ui/components/input-group'
import { Skeleton } from '@detent/ui/components/skeleton'
import { toast } from '@detent/ui/components/toast'
import { css, cx } from '@detent/ui/css'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CornerUpLeftIcon } from 'lucide-react'
import { use, useId, useState } from 'react'

import { LoadingStatus } from '@/components/loading-status'
import { UserAvatar } from '@/components/user-avatar'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { CommentEditor } from './comment-editor'
import { invalidatePostComments } from './comments.queries'
import { ReplyDraftContext } from './reply-drafts'

type CommentComposerProps = {
  slug: string
  parentId?: string
  replyToId?: string
  recipient?: string
  onCancel?: () => void
}

export function CommentComposer(props: CommentComposerProps) {
  const { slug, parentId, replyToId, recipient, onCancel } = props
  const drafts = use(ReplyDraftContext)
  const draftId = replyToId ?? ''
  const [revision, setRevision] = useState(0)
  const [initialBody] = useState(() => drafts?.read(draftId) ?? '')
  const inputId = useId()
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`
  const replyingTo = recipient ? `${m.blog_reply_to()} ${recipient}` : undefined
  const description = replyingTo || !parentId ? hintId : undefined
  const sendLabel = parentId ? m.blog_comments_reply() : m.blog_comments_send_comment()
  const session = authClient.useSession()
  const user = session.data?.user
  const queryClient = useQueryClient()

  const action = cx(
    'studio-primary studio-action',
    css({
      borderRadius: 'lg',
      height: 'auto',
      minHeight: '[2.4rem]',
      paddingInline: '4',
      color: 'background',
      fontSize: '[.92rem]',
      fontWeight: 'medium',
      letterSpacing: 'label',
      lineHeight: 'body',
      backgroundColor: 'foreground',
      _hover: { backgroundColor: '[color-mix(in srgb, {colors.foreground} 89%, {colors.background})]' },
      _disabled: { opacity: 0.45 },
      '@media (width < 561px)': { marginLeft: 'auto' },
    }),
  )

  const form = useForm({
    defaultValues: { body: initialBody },
    validators: {
      onSubmit: CreateCommentInputSchema.pick({ body: true }),
    },
    onSubmit: ({ value }) => {
      if (!session.data || mutation.isPending) return
      mutation.mutate({ slug, parentId, replyToId, body: value.body.trim(), locale: getLocale() })
    },
  })

  const mutation = useMutation(
    orpc.comments.create.mutationOptions({
      onSuccess: async () => {
        form.reset({ body: '' })
        if (onCancel) onCancel()
        else {
          drafts?.discard(draftId)
          setRevision((previous) => previous + 1)
        }

        await invalidatePostComments(queryClient, slug)
        toast.add({
          type: 'success',
          title: parentId ? m.success_reply_posted() : m.success_comment_posted(),
        })
      },
      onError: (error) => {
        toast.add({
          type: 'error',
          title: getMutationErrorMessage(
            error,
            parentId ? m.error_create_reply_failed() : m.error_create_comment_failed(),
          ),
        })
      },
    }),
  )

  if (session.isPending)
    return (
      <Skeleton className={css({ width: 'full', height: '36' })}>
        <LoadingStatus />
      </Skeleton>
    )
  return (
    <form
      noValidate
      onSubmit={async (event) => {
        event.preventDefault()
        await form.handleSubmit()
      }}
      className={css({
        display: 'grid',
        alignItems: 'flex-start',
        columnGap: '[.95rem]',
        gridTemplateColumns: '2.4rem minmax(0, 1fr)',
        ':where([data-replies]) &': { columnGap: '[.78rem]', gridTemplateColumns: '2rem minmax(0, 1fr)' },
        '@media (width < 561px)': { columnGap: '[.68rem]', gridTemplateColumns: '2rem minmax(0, 1fr)' },
      })}
      aria-busy={mutation.isPending}
    >
      {user ? (
        <UserAvatar
          aria-hidden='true'
          id={user.id}
          name={user.name}
          avatarSeed={user.avatarSeed}
          author={user.role === 'admin'}
          className={css({ aspectRatio: 'square', borderRadius: 'control', boxSize: 'auto', width: 'full' })}
        />
      ) : (
        <svg
          aria-hidden='true'
          viewBox='-2 -2 18 18'
          className={css({
            borderRadius: 'control',
            width: 'full',
            fill: 'guestAvatar.ink',
            backgroundColor: 'guestAvatar.background',
          })}
          shapeRendering='crispEdges'
        >
          <path d='M4 3h2v4H4zm4 0h2v4H8zM2 8h2v2h6V8h2v2h-1v1H9v1H5v-1H3v-1H2z' />
        </svg>
      )}
      <InputGroup
        className={css({
          alignItems: 'stretch',
          flexDirection: 'column',
          borderColor: 'var(--edge)',
          borderRadius: 'var(--ui-radius)',
          minWidth: '0',
          height: 'auto',
          overflow: 'hidden',
        })}
      >
        <form.Field name='body'>
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

            return (
              <Field data-invalid={isInvalid} className={css({ gap: '0' })}>
                <FieldLabel htmlFor={inputId} className={css({ srOnly: true })}>
                  {parentId ? m.blog_comments_reply_to_comment() : m.blog_comments_placeholder()}
                </FieldLabel>
                {replyingTo && (
                  <span
                    id={hintId}
                    className={css({
                      display: 'flex',
                      gap: '[.4rem]',
                      alignItems: 'center',
                      minWidth: '0',
                      paddingInline: '4',
                      paddingTop: '[.8rem]',
                      color: 'muted-foreground',
                      fontSize: 'sm',
                      lineHeight: 'control',
                      overflowWrap: 'anywhere',
                    })}
                  >
                    <CornerUpLeftIcon aria-hidden='true' className={css({ flexShrink: '0', boxSize: '[1.02rem]' })} />
                    {replyingTo}
                  </span>
                )}
                <CommentEditor
                  key={revision}
                  id={inputId}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  placeholder={parentId ? m.blog_comments_reply_placeholder() : undefined}
                  aria-invalid={isInvalid}
                  aria-describedby={isInvalid ? [description, errorId].filter(Boolean).join(' ') : description}
                  onChange={(value) => {
                    field.handleChange(value)
                    drafts?.update(draftId, value)
                  }}
                  onSubmit={(event) => {
                    event.currentTarget.form?.requestSubmit()
                  }}
                  onCancel={onCancel}
                  disabled={!user || mutation.isPending}
                  isReply={Boolean(parentId)}
                />
                {isInvalid && (
                  <FieldError
                    id={errorId}
                    className={css({ paddingInline: '4', fontSize: 'sm', lineHeight: 'sm' })}
                    errors={field.state.meta.errors.map((error) => {
                      if (error && 'code' in error) {
                        if (error.code === 'too_small') {
                          return {
                            message: parentId ? m.error_reply_cannot_be_empty() : m.error_comment_cannot_be_empty(),
                          }
                        }
                        if (error.code === 'too_big') {
                          return { message: m.error_message_too_long({ limit: COMMENT_MAX_LENGTH }) }
                        }
                      }
                      return { message: m.error_something_went_wrong() }
                    })}
                  />
                )}
                <div
                  className={css({
                    display: 'flex',
                    gap: '[.85rem]',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: '[.85rem]',
                    paddingLeft: '[1.05rem]',
                    paddingRight: '[.85rem]',
                    paddingTop: '[.55rem]',
                    '@media (width < 561px)': {
                      paddingInline: '[.72rem]',
                      paddingBottom: '[.7rem]',
                      paddingTop: '2',
                      flexWrap: 'wrap',
                    },
                  })}
                >
                  {parentId ? (
                    <button
                      type='button'
                      className={css({
                        minHeight: '[2.2rem]',
                        color: 'copy',
                        textUnderlineOffset: '3px',
                        _hover: { color: 'foreground', textDecorationLine: 'underline' },
                        '@media (width < 561px)': { minHeight: '[2.6rem]' },
                      })}
                      disabled={mutation.isPending}
                      onClick={onCancel}
                    >
                      {m.common_cancel()}
                    </button>
                  ) : (
                    <small
                      id={hintId}
                      className={css({
                        maxWidth: '[36ch]',
                        color: 'muted-foreground',
                        fontSize: '[.81rem]',
                        lineHeight: 'compact',
                      })}
                    >
                      {user ? m.blog_comment_hint() : m.blog_comment_sign_in()}
                    </small>
                  )}
                  {user ? (
                    <Button type='submit' className={action} disabled={mutation.isPending || !field.state.value.trim()}>
                      {mutation.isPending ? m.common_loading() : sendLabel}
                    </Button>
                  ) : (
                    <DialogTrigger
                      handle={signInDialogHandle}
                      render={<Button type='button' className={action} disabled={session.isPending} />}
                    >
                      {m.common_sign_in()}
                    </DialogTrigger>
                  )}
                </div>
              </Field>
            )
          }}
        </form.Field>
      </InputGroup>
    </form>
  )
}
