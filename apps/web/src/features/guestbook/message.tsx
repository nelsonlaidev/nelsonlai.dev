import type { Session } from '@nelsonlaidev/auth'
import type { GuestbookMessage } from './types'

import { CreateGuestbookMessageInputSchema, GUESTBOOK_MESSAGE_MAX_LENGTH } from '@nelsonlaidev/api/schema/guestbook'
import { DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import { Field, FieldError, FieldLabel } from '@nelsonlaidev/ui/components/field'
import { Textarea } from '@nelsonlaidev/ui/components/textarea'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { HeartIcon } from 'lucide-react'
import { use, useEffect, useId, useRef, useState } from 'react'

import { ReplyDraftContext } from '@/components/reply-drafts'
import { UserAvatar } from '@/components/user-avatar'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { getRequestErrorMessage } from '@/lib/get-request-error-message'
import { getTextFieldErrors } from '@/lib/get-text-field-errors'
import { orpc } from '@/lib/orpc-client'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { guestbookAuthorName } from './author-name'
import { DeleteButton } from './delete-button'
import { updateGuestbookMessage } from './guestbook.queries'

export function Message(props: { message: GuestbookMessage; session: Session | null }) {
  const { message, session } = props
  const { id, body, createdAt, user, reply, viewerOwnsMessage } = message
  const name = guestbookAuthorName(user.id, user.name)
  const isAdmin = session?.user.role === 'admin'
  const date = useFormattedDate(createdAt, { formatName: 'long' })
  const client = useQueryClient()
  const drafts = use(ReplyDraftContext)
  const replying = drafts?.active?.id === id
  const shouldFocusReply = drafts?.active?.focus
  const [initialBody] = useState(() => drafts?.read(id) ?? '')
  const inputId = useId()
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const replyButtonRef = useRef<HTMLButtonElement>(null)
  const restoreFocusRef = useRef(false)
  const author = (
    <span className='flex items-center gap-1 text-[.8rem] font-emphasis before:size-2 before:rounded-xs before:bg-orange'>
      {m.blog_comments_author()}
    </span>
  )

  const replyMutation = useMutation(
    orpc.guestbook.reply.mutationOptions({
      onError: (error, input) => {
        toast.add({
          type: 'error',
          title: getRequestErrorMessage(
            error,
            input.body === null ? m.error_delete_message_failed() : m.error_create_reply_failed(),
          ),
        })
      },
      onSuccess: async (result, input) => {
        toast.add({
          type: 'success',
          title: input.body === null ? m.success_message_deleted() : m.success_reply_posted(),
        })
        form.reset({ body: '' })
        drafts?.discard(id)
        return updateGuestbookMessage(client, input.id, { reply: result })
      },
    }),
  )

  const form = useForm({
    defaultValues: { body: initialBody },
    validators: { onSubmit: CreateGuestbookMessageInputSchema },
    onSubmit: ({ value }) => {
      if (!replyMutation.isPending) replyMutation.mutate({ id, body: value.body })
    },
  })

  function cancelReply() {
    if (replyMutation.isPending) return
    restoreFocusRef.current = Boolean(drafts)
    form.reset({ body: '' })
    drafts?.discard(id)
  }

  useEffect(() => {
    if (replying && !reply) {
      restoreFocusRef.current = false
      if (shouldFocusReply) fieldRef.current?.focus()
      return
    }

    if (restoreFocusRef.current) {
      restoreFocusRef.current = false
      replyButtonRef.current?.focus()
    }
  }, [replying, shouldFocusReply, reply])

  return (
    <>
      <UserAvatar
        aria-hidden='true'
        id={user.id}
        name={name}
        avatarSeed={user.avatarSeed}
        author={user.role === 'admin'}
        className='size-[2.6rem] max-[801px]:size-[2.2rem]'
      />
      <div className='min-w-0'>
        <div className='flex flex-wrap items-center gap-[.65rem] max-[801px]:gap-x-2 max-[801px]:gap-y-[.33rem]'>
          <strong dir='auto' className='text-[1.06rem] font-[610] tracking-[-.031em] wrap-anywhere'>
            {name}
          </strong>
          {user.role === 'admin' && author}
          <time
            className='ml-auto text-[.87rem] tracking-[-.01em] text-muted-foreground max-[801px]:text-[.81rem]'
            dateTime={createdAt.toISOString()}
          >
            {date ?? '–'}
          </time>
        </div>
        <p
          dir='auto'
          className='mt-[.33rem] leading-[1.62] tracking-control wrap-anywhere whitespace-pre-wrap text-foreground/85'
        >
          {body}
        </p>

        <div className='mt-[.36rem] flex items-center gap-[1.2rem] text-detail text-muted-foreground [&_button]:flex [&_button]:min-h-[2.15rem] [&_button]:min-w-11 [&_button]:items-center [&_button]:gap-1.5 max-[801px]:[&_button]:min-h-10 [&_button:hover]:text-foreground'>
          <MessageLikeButton message={message} viewerId={session?.user.id} />
          {(viewerOwnsMessage || isAdmin) && <DeleteButton id={id} />}
          {isAdmin && !viewerOwnsMessage && !reply && !replying && (
            <button
              ref={replyButtonRef}
              type='button'
              onClick={() => {
                drafts?.select(id)
              }}
            >
              {m.blog_comments_reply()}
            </button>
          )}
        </div>

        {reply && (
          <div className='relative mt-3 mb-[.4rem] grid grid-cols-[2rem_minmax(0,1fr)] gap-3 before:absolute before:top-[-.65rem] before:left-[-2.34rem] before:h-[1.6rem] before:w-[1.28rem] before:rounded-bl-[10px] before:border-b-[1.5px] before:border-l-[1.5px] max-[801px]:before:left-[-1.97rem]'>
            <UserAvatar
              aria-hidden='true'
              id={reply.userId}
              avatarSeed={reply.avatarSeed}
              name={reply.name ?? SITE.author}
              author
            />
            <div>
              <div className='flex flex-wrap items-center gap-2'>
                <strong dir='auto'>{reply.name ?? SITE.author}</strong>
                {author}
              </div>
              <p
                dir='auto'
                className='mt-[.33rem] leading-[1.62] tracking-control wrap-anywhere whitespace-pre-wrap text-foreground/85'
              >
                {reply.body}
              </p>
              {isAdmin && reply.userId === session.user.id && (
                <DeleteButton
                  id={id}
                  reply={{
                    pending: replyMutation.isPending,
                    remove: () => {
                      replyMutation.mutate({ id, body: null })
                    },
                  }}
                />
              )}
            </div>
          </div>
        )}

        {isAdmin && !reply && replying && (
          <form
            noValidate
            className='mt-3 grid gap-3 rounded-xl border bg-panel p-3'
            aria-busy={replyMutation.isPending}
            onKeyDownCapture={(event) => {
              if (event.key !== 'Escape' || event.nativeEvent.isComposing) return
              event.preventDefault()
              cancelReply()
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
                    <FieldLabel htmlFor={inputId} className='text-sm wrap-anywhere text-muted-foreground'>
                      {replyingTo}
                    </FieldLabel>
                    <Textarea
                      ref={fieldRef}
                      id={inputId}
                      name={field.name}
                      required
                      disabled={replyMutation.isPending}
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
                      <FieldError
                        id={`${inputId}-error`}
                        errors={getTextFieldErrors(field.state.meta.errors, {
                          empty: m.error_message_cannot_be_empty(),
                          tooLong: m.error_message_too_long({ limit: GUESTBOOK_MESSAGE_MAX_LENGTH }),
                        })}
                      />
                    )}
                  </Field>
                )
              }}
            </form.Field>
            <div className='flex items-center justify-end gap-4 text-sm'>
              <button type='button' disabled={replyMutation.isPending} onClick={cancelReply}>
                {m.common_cancel()}
              </button>
              <form.Subscribe selector={(state) => state.values.body.trim().length}>
                {(length) => (
                  <button
                    type='submit'
                    disabled={replyMutation.isPending || length === 0}
                    className='rounded-lg bg-foreground px-4 py-2 text-background'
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

function MessageLikeButton(props: { message: GuestbookMessage; viewerId?: string }) {
  const { message, viewerId } = props
  const { id, likeCount, viewerHasLiked } = message
  const client = useQueryClient()
  const likeDescriptionId = useId()
  const like = useMutation(
    orpc.guestbook.like.mutationOptions({
      onError: (error) => {
        toast.add({ type: 'error', title: getRequestErrorMessage(error, m.error_something_went_wrong()) })
      },
      onSuccess: async (result, input) => {
        if (viewerId) await updateGuestbookMessage(client, input.id, { like: result, userId: viewerId })
      },
    }),
  )
  const liked = like.isPending ? like.variables.liked : viewerHasLiked
  const count = likeCount + Number(liked) - Number(viewerHasLiked)
  const reaction = (
    <>
      <span className='sr-only' id={likeDescriptionId}>
        {m.admin_dashboard_stats_likes()} {count}
      </span>
      <HeartIcon className='size-[1.09rem]' aria-hidden='true' />
      {count ? count.toLocaleString(getLocale()) : null}
    </>
  )

  if (!viewerId) {
    return (
      <DialogTrigger handle={signInDialogHandle} aria-label={m.common_like()} aria-describedby={likeDescriptionId}>
        {reaction}
      </DialogTrigger>
    )
  }

  return (
    <button
      type='button'
      aria-label={m.common_like()}
      aria-describedby={likeDescriptionId}
      aria-pressed={liked}
      className='aria-pressed:[&_svg]:fill-orange aria-pressed:[&_svg]:stroke-orange'
      disabled={like.isPending}
      onClick={() => {
        like.mutate({ id, liked: !liked })
      }}
    >
      {reaction}
    </button>
  )
}
