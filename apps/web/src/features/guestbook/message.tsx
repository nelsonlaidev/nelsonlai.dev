import type { Session } from '@detent/auth'
import type { GuestbookMessage } from './types'

import { CreateGuestbookMessageInputSchema, GUESTBOOK_MESSAGE_MAX_LENGTH } from '@detent/api/schema/guestbook'
import { DialogTrigger } from '@detent/ui/components/dialog'
import { Field, FieldError, FieldLabel } from '@detent/ui/components/field'
import { Textarea } from '@detent/ui/components/textarea'
import { toast } from '@detent/ui/components/toast'
import { css } from '@detent/ui/css'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { HeartIcon } from 'lucide-react'
import { use, useEffect, useId, useRef, useState } from 'react'

import { UserAvatar } from '@/components/user-avatar'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { ReplyDraftContext } from '@/features/comments/reply-drafts'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { guestbookAuthorName } from './author-name'
import { DeleteButton } from './delete-button'

export function Message(props: { message: GuestbookMessage; session: Session | null }) {
  const { message, session } = props
  const { id, body, createdAt, user, reply, likeCount, viewerHasLiked } = message
  const name = guestbookAuthorName(user.id, user.name)
  const mine = message.viewerOwnsMessage
  const admin = session?.user.role === 'admin'
  const date = useFormattedDate(createdAt, { formatName: 'long' })
  const client = useQueryClient()
  const drafts = use(ReplyDraftContext)
  const replying = drafts?.active?.id === id
  const [initialBody] = useState(() => drafts?.read(id) ?? '')
  const inputId = useId()
  const likeDescriptionId = useId()
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const replyButtonRef = useRef<HTMLButtonElement>(null)
  const restoreFocusRef = useRef(false)
  const author = (
    <span
      className={css({
        display: 'flex',
        gap: '1',
        alignItems: 'center',
        fontSize: '[.8rem]',
        fontWeight: 'emphasis',
        _before: { borderRadius: 'xs', boxSize: '2', backgroundColor: 'var(--orange)', content: '""' },
      })}
    >
      {m.blog_comments_author()}
    </span>
  )

  const like = useMutation(
    orpc.guestbook.like.mutationOptions({
      onError: (error) => {
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_something_went_wrong()) })
      },
      onSuccess: async () => client.invalidateQueries({ queryKey: orpc.guestbook.list.key() }),
    }),
  )
  const liked = like.isPending ? like.variables.liked : viewerHasLiked
  const count = likeCount + Number(liked) - Number(viewerHasLiked)
  const reaction = (
    <>
      <span className={css({ srOnly: true })} id={likeDescriptionId}>
        {m.admin_dashboard_stats_likes()} {count}
      </span>
      <HeartIcon className={css({ boxSize: '[1.09rem]' })} aria-hidden='true' />
      {count ? count.toLocaleString(getLocale()) : null}
    </>
  )

  const answer = useMutation(
    orpc.guestbook.reply.mutationOptions({
      onError: (error, input) => {
        toast.add({
          type: 'error',
          title: getMutationErrorMessage(
            error,
            input.body === null ? m.error_delete_message_failed() : m.error_create_reply_failed(),
          ),
        })
      },
      onSuccess: async (_, input) => {
        toast.add({
          type: 'success',
          title: input.body === null ? m.success_message_deleted() : m.success_reply_posted(),
        })
        form.reset({ body: '' })
        drafts?.discard(id)
        await client.invalidateQueries({ queryKey: orpc.guestbook.list.key() })
      },
    }),
  )

  const form = useForm({
    defaultValues: { body: initialBody },
    validators: { onSubmit: CreateGuestbookMessageInputSchema },
    onSubmit: ({ value }) => {
      if (!answer.isPending) answer.mutate({ id, body: value.body })
    },
  })

  function cancel() {
    if (answer.isPending) return
    restoreFocusRef.current = Boolean(drafts)
    form.reset({ body: '' })
    drafts?.discard(id)
  }

  useEffect(() => {
    if (replying && !reply) {
      restoreFocusRef.current = false
      fieldRef.current?.focus()
      return
    }

    if (restoreFocusRef.current) {
      restoreFocusRef.current = false
      replyButtonRef.current?.focus()
    }
  }, [replying, reply])

  return (
    <>
      <UserAvatar
        aria-hidden='true'
        id={user.id}
        name={name}
        avatarSeed={user.avatarSeed}
        author={user.role === 'admin'}
        className={css({ boxSize: '[2.6rem]', _mobile: { boxSize: '[2.2rem]' } })}
      />
      <div className={css({ minWidth: '0' })}>
        <div
          className={css({
            display: 'flex',
            gap: '[.65rem]',
            alignItems: 'center',
            flexWrap: 'wrap',
            _mobile: { columnGap: '2', rowGap: '[.33rem]' },
          })}
        >
          <strong
            dir='auto'
            className={css({
              fontSize: '[1.06rem]',
              fontWeight: '[610]',
              letterSpacing: '[-.031em]',
              overflowWrap: 'anywhere',
            })}
          >
            {name}
          </strong>
          {user.role === 'admin' && author}
          <time
            className={css({
              marginLeft: 'auto',
              color: 'muted-foreground',
              fontSize: '[.87rem]',
              letterSpacing: '[-.01em]',
              _mobile: { fontSize: '[.81rem]' },
            })}
            dateTime={createdAt.toISOString()}
          >
            {date ?? '–'}
          </time>
        </div>
        <p
          dir='auto'
          className={css({
            marginTop: '[.33rem]',
            color: 'foreground/85',
            letterSpacing: 'control',
            lineHeight: '[1.62]',
            overflowWrap: 'anywhere',
            whiteSpace: 'pre-wrap',
          })}
        >
          {body}
        </p>

        <div
          className={css({
            display: 'flex',
            gap: '[1.2rem]',
            alignItems: 'center',
            marginTop: '[.36rem]',
            color: 'muted-foreground',
            fontSize: '[.9rem]',
            '& button': { display: 'flex', gap: '1.5', alignItems: 'center', minWidth: '11', minHeight: '[2.15rem]' },
            _mobile: { '& button': { minHeight: '10' } },
            '& button:hover': { color: 'foreground' },
          })}
        >
          {session ? (
            <button
              type='button'
              aria-label={m.common_like()}
              aria-describedby={likeDescriptionId}
              aria-pressed={liked}
              className={css({ '&[aria-pressed=true] svg': { fill: 'var(--orange)', stroke: 'var(--orange)' } })}
              disabled={like.isPending}
              onClick={() => {
                like.mutate({ id, liked: !liked })
              }}
            >
              {reaction}
            </button>
          ) : (
            <DialogTrigger
              handle={signInDialogHandle}
              aria-label={m.common_like()}
              aria-describedby={likeDescriptionId}
            >
              {reaction}
            </DialogTrigger>
          )}
          {(mine || admin) && <DeleteButton id={id} />}
          {admin && !mine && !reply && !replying && (
            <button
              ref={replyButtonRef}
              type='button'
              onClick={() => {
                drafts?.select(id, null)
              }}
            >
              {m.blog_comments_reply()}
            </button>
          )}
        </div>

        {reply && (
          <div
            className={css({
              display: 'grid',
              position: 'relative',
              gap: '3',
              gridTemplateColumns: '2rem minmax(0, 1fr)',
              marginBottom: '[.4rem]',
              marginTop: '3',
              _before: {
                position: 'absolute',
                left: '[-2.34rem]',
                top: '[-.65rem]',
                borderBottomWidth: '1.5px',
                borderLeftWidth: '1.5px',
                borderBottomLeftRadius: '[10px]',
                width: '[1.28rem]',
                height: '[1.6rem]',
                content: '""',
              },
              _mobile: { _before: { left: '[-1.97rem]', content: '""' } },
            })}
          >
            <UserAvatar
              aria-hidden='true'
              id={reply.userId}
              avatarSeed={reply.avatarSeed}
              name={reply.name ?? SITE.author}
              author
            />
            <div>
              <div className={css({ display: 'flex', gap: '2', alignItems: 'center', flexWrap: 'wrap' })}>
                <strong dir='auto'>{reply.name ?? SITE.author}</strong>
                {author}
              </div>
              <p
                dir='auto'
                className={css({
                  marginTop: '[.33rem]',
                  color: 'foreground/85',
                  letterSpacing: 'control',
                  lineHeight: '[1.62]',
                  overflowWrap: 'anywhere',
                  whiteSpace: 'pre-wrap',
                })}
              >
                {reply.body}
              </p>
              {admin && reply.userId === session.user.id && (
                <DeleteButton
                  id={id}
                  reply={{
                    pending: answer.isPending,
                    remove: () => {
                      answer.mutate({ id, body: null })
                    },
                  }}
                />
              )}
            </div>
          </div>
        )}

        {admin && !reply && replying && (
          <form
            noValidate
            className={css({
              display: 'grid',
              gap: '3',
              borderRadius: 'xl',
              borderWidth: '1px',
              marginTop: '3',
              padding: '3',
              backgroundColor: 'panel',
            })}
            aria-busy={answer.isPending}
            onKeyDownCapture={(event) => {
              if (event.key !== 'Escape' || event.nativeEvent.isComposing) return
              event.preventDefault()
              cancel()
            }}
            onSubmit={async (event) => {
              event.preventDefault()
              await form.handleSubmit()
            }}
          >
            <form.Field name='body'>
              {(field) => {
                const invalid = field.state.meta.isTouched && !field.state.meta.isValid
                const replyingTo = `${m.blog_reply_to()} ${name}`
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel
                      htmlFor={inputId}
                      className={css({
                        color: 'muted-foreground',
                        fontSize: 'sm',
                        lineHeight: 'sm',
                        overflowWrap: 'anywhere',
                      })}
                    >
                      {replyingTo}
                    </FieldLabel>
                    <Textarea
                      ref={fieldRef}
                      id={inputId}
                      name={field.name}
                      required
                      disabled={answer.isPending}
                      placeholder={m.blog_comments_reply_placeholder()}
                      maxLength={GUESTBOOK_MESSAGE_MAX_LENGTH}
                      value={field.state.value}
                      aria-invalid={invalid}
                      aria-describedby={invalid ? `${inputId}-error` : undefined}
                      onBlur={field.handleBlur}
                      onChange={(event) => {
                        field.handleChange(event.target.value)
                        drafts.update(id, event.target.value)
                      }}
                    />
                    {invalid && (
                      <FieldError id={`${inputId}-error`}>
                        {field.state.meta.errors.some((error) => error && 'code' in error && error.code === 'too_big')
                          ? m.error_message_too_long({ limit: GUESTBOOK_MESSAGE_MAX_LENGTH })
                          : m.error_message_cannot_be_empty()}
                      </FieldError>
                    )}
                  </Field>
                )
              }}
            </form.Field>
            <div
              className={css({
                display: 'flex',
                gap: '4',
                alignItems: 'center',
                justifyContent: 'flex-end',
                fontSize: 'sm',
                lineHeight: 'sm',
              })}
            >
              <button type='button' disabled={answer.isPending} onClick={cancel}>
                {m.common_cancel()}
              </button>
              <form.Subscribe selector={(state) => state.values.body.trim().length}>
                {(length) => (
                  <button
                    type='submit'
                    disabled={answer.isPending || length === 0}
                    className={css({
                      borderRadius: 'lg',
                      paddingInline: '4',
                      paddingBlock: '2',
                      color: 'background',
                      backgroundColor: 'foreground',
                    })}
                  >
                    {m.blog_comments_reply()}
                  </button>
                )}
              </form.Subscribe>
            </div>
          </form>
        )}
      </div>
    </>
  )
}
