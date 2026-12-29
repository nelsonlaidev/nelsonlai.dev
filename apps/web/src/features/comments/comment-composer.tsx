import type { Locale } from '@/paraglide/runtime'

import { COMMENT_MAX_LENGTH, CreateCommentInputSchema } from '@nelsonlaidev/api/schema/comments'
import { authClient } from '@nelsonlaidev/auth/client'
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import { Field, FieldError, FieldLabel } from '@nelsonlaidev/ui/components/field'
import { InputGroup } from '@nelsonlaidev/ui/components/input-group'
import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useForm } from '@tanstack/react-form'
import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query'
import { CornerUpLeftIcon } from 'lucide-react'
import { use, useId, useRef, useState } from 'react'

import { primaryStyle } from '@/components/action-styles'
import { LoadingStatus } from '@/components/loading-status'
import { ReplyDraftContext } from '@/components/reply-drafts'
import { UserAvatar } from '@/components/user-avatar'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { getTextFieldErrors } from '@/lib/get-text-field-errors'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { CommentEditor } from './comment-editor'
import { invalidatePostComments } from './comments.queries'

const actionClassName = cn(
  primaryStyle,
  'studio-action h-auto min-h-[2.4rem] rounded-control px-4 text-[.92rem] leading-normal font-medium tracking-label disabled:opacity-45 max-[561px]:ml-auto',
)

type CommentComposerProps = {
  locale?: Locale
  slug: string
  parentId?: string
  replyToId?: string
  recipient?: string
}

export function CommentComposer(props: CommentComposerProps) {
  const { slug, parentId, replyToId, recipient } = props
  const isReply = Boolean(parentId)
  const drafts = use(ReplyDraftContext)
  const draftId = replyToId ?? ''
  const [revision, setRevision] = useState(0)
  const [initialBody] = useState(() => drafts?.read(draftId) ?? '')
  const formRef = useRef<HTMLFormElement>(null)

  const inputId = useId()
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`
  const replyingTo = recipient ? `${m.blog_reply_to()} ${recipient}` : undefined
  const descriptionId = replyingTo || !isReply ? hintId : undefined
  const sendLabel = isReply ? m.blog_comments_reply() : m.blog_comments_send_comment()

  const session = authClient.useSession()
  const user = session.data?.user
  const queryClient = useQueryClient()

  // A reply can be collapsed and reopened while its original composer is submitting.
  const mutationKey = [...orpc.comments.create.mutationKey(), { slug, userId: user?.id, replyToId }]
  const mutationFilter = { mutationKey, exact: true }
  const submitting = useIsMutating(mutationFilter) > 0

  function discardDraft() {
    drafts?.discard(draftId)

    const element = formRef.current
    if (!replyToId || !element) return

    // Disabling a focused editor can move focus to the body. Leave other controls alone.
    if (document.activeElement === document.body || element.contains(document.activeElement)) {
      document.querySelector<HTMLElement>(`#reply-${CSS.escape(replyToId)}`)?.focus()
    }
  }

  const form = useForm({
    defaultValues: { body: initialBody },
    validators: {
      onSubmit: CreateCommentInputSchema.pick({ body: true }),
    },
    onSubmit: ({ value }) => {
      if (!session.data || queryClient.isMutating(mutationFilter) > 0) return

      const notificationLocale = getLocale()
      mutation.mutate({
        slug,
        parentId,
        replyToId,
        body: value.body.trim(),
        locale: props.locale ?? notificationLocale,
        notificationLocale,
      })
    },
  })

  const mutation = useMutation(
    orpc.comments.create.mutationOptions({
      mutationKey,
      // Compare the original draft, including whitespace trimmed from the request.
      onMutate: () => drafts?.read(draftId),
      onSuccess: async (_result, _input, submittedDraft) => {
        if (drafts?.read(draftId) === submittedDraft) {
          discardDraft()
          if (!isReply) {
            form.reset({ body: '' })
            setRevision((previous) => previous + 1)
          }
        }

        await invalidatePostComments(queryClient, slug)
        toast.add({
          type: 'success',
          title: isReply ? m.success_reply_posted() : m.success_comment_posted(),
        })
      },
      onError: (error) => {
        toast.add({
          type: 'error',
          title: getMutationErrorMessage(
            error,
            isReply ? m.error_create_reply_failed() : m.error_create_comment_failed(),
          ),
        })
      },
    }),
  )

  if (session.isPending) {
    return (
      <Skeleton className='h-36 w-full'>
        <LoadingStatus />
      </Skeleton>
    )
  }

  const commentHint = user ? m.blog_comment_hint() : m.blog_comment_sign_in()
  const submitLabel = submitting ? m.common_loading() : sendLabel

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={async (event) => {
        event.preventDefault()
        await form.handleSubmit()
      }}
      className='grid grid-cols-[2.4rem_minmax(0,1fr)] items-start gap-x-[.95rem] in-data-replies:grid-cols-[2rem_minmax(0,1fr)] in-data-replies:gap-x-[.78rem] max-[561px]:grid-cols-[2rem_minmax(0,1fr)] max-[561px]:gap-x-[.68rem]!'
      aria-busy={submitting}
    >
      {user ? (
        <UserAvatar
          aria-hidden='true'
          id={user.id}
          name={user.name}
          avatarSeed={user.avatarSeed}
          author={user.role === 'admin'}
          className='aspect-square size-auto w-full rounded-control'
        />
      ) : (
        <svg
          aria-hidden='true'
          viewBox='-2 -2 18 18'
          className='w-full rounded-control bg-[#9cc7eb] fill-[#162634]'
          shapeRendering='crispEdges'
        >
          <path d='M4 3h2v4H4zm4 0h2v4H8zM2 8h2v2h6V8h2v2h-1v1H9v1H5v-1H3v-1H2z' />
        </svg>
      )}
      <InputGroup className='h-auto min-w-0 flex-col items-stretch overflow-hidden rounded-control border-edge!'>
        <form.Field name='body'>
          {(field) => {
            const { isTouched, isValid, errors } = field.state.meta
            const isInvalid = isTouched && !isValid
            const describedBy = isInvalid ? [descriptionId, errorId].filter(Boolean).join(' ') : descriptionId

            return (
              <Field data-invalid={isInvalid} className='gap-0'>
                <FieldLabel htmlFor={inputId} className='sr-only'>
                  {isReply ? m.blog_comments_reply_to_comment() : m.blog_comments_placeholder()}
                </FieldLabel>
                {replyingTo && (
                  <span
                    id={hintId}
                    className='flex min-w-0 items-center gap-[.4rem] px-4 pt-[.8rem] text-sm leading-control wrap-anywhere text-muted-foreground'
                  >
                    <CornerUpLeftIcon aria-hidden='true' className='size-[1.02rem] shrink-0' />
                    {replyingTo}
                  </span>
                )}
                <CommentEditor
                  key={revision}
                  id={inputId}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  placeholder={isReply ? m.blog_comments_reply_placeholder() : undefined}
                  aria-invalid={isInvalid}
                  aria-describedby={describedBy}
                  onChange={(value) => {
                    field.handleChange(value)
                    drafts?.update(draftId, value)
                  }}
                  onSubmit={(event) => {
                    event.currentTarget.form?.requestSubmit()
                  }}
                  onCancel={isReply && !submitting ? discardDraft : undefined}
                  disabled={!user || submitting}
                  isReply={isReply}
                  // Focus only the editor opened by the user's reply action.
                  // oxlint-disable-next-line jsx-a11y/no-autofocus
                  autoFocus={Boolean(isReply && drafts?.active?.focus)}
                />
                {isInvalid && (
                  <FieldError
                    id={errorId}
                    className='px-4 text-sm'
                    errors={getTextFieldErrors(errors, {
                      empty: isReply ? m.error_reply_cannot_be_empty() : m.error_comment_cannot_be_empty(),
                      tooLong: m.error_message_too_long({ limit: COMMENT_MAX_LENGTH }),
                    })}
                  />
                )}
                <div className='flex items-center justify-between gap-[.85rem] pt-[.55rem] pr-[.85rem] pb-[.85rem] pl-[1.05rem] max-[561px]:flex-wrap max-[561px]:px-[.72rem] max-[561px]:pt-2 max-[561px]:pb-[.7rem]'>
                  {isReply ? (
                    <button
                      type='button'
                      className='min-h-[2.2rem] text-copy underline-offset-3 hover:text-foreground hover:underline max-[561px]:min-h-[2.6rem]'
                      disabled={submitting}
                      onClick={discardDraft}
                    >
                      {m.common_cancel()}
                    </button>
                  ) : (
                    <small id={hintId} className='max-w-[36ch] text-[.81rem]/compact text-muted-foreground'>
                      {commentHint}
                    </small>
                  )}
                  {user ? (
                    <Button
                      type='submit'
                      className={actionClassName}
                      disabled={submitting || !field.state.value.trim()}
                    >
                      {submitLabel}
                    </Button>
                  ) : (
                    <DialogTrigger
                      handle={signInDialogHandle}
                      render={<Button type='button' className={actionClassName} />}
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
