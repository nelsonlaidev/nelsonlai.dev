import type { Session } from '@detent/auth'

import { CreateGuestbookMessageInputSchema, GUESTBOOK_MESSAGE_MAX_LENGTH } from '@detent/api/schema/guestbook'
import { Button } from '@detent/ui/components/button'
import { Field, FieldError, FieldLabel } from '@detent/ui/components/field'
import { InputGroup, InputGroupTextarea } from '@detent/ui/components/input-group'
import { toast } from '@detent/ui/components/toast'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { use, useId, useState } from 'react'

import { UserAvatar } from '@/components/user-avatar'
import { ReplyDraftContext } from '@/features/comments/reply-drafts'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { SignIn } from './sign-in'

type MessageBoxProps = {
  user?: Session['user']
  onCreated?: (id: string) => void
}

export function MessageBox(props: MessageBoxProps) {
  const { user } = props
  const inputId = useId()
  const errorId = `${inputId}-error`
  const queryClient = useQueryClient()
  const drafts = use(ReplyDraftContext)
  const [initialBody] = useState(() => drafts?.read('') ?? '')

  const form = useForm({
    defaultValues: {
      body: initialBody,
    },
    validators: {
      onSubmit: CreateGuestbookMessageInputSchema,
    },
    onSubmit: ({ value }) => {
      if (isBusy) return
      mutation.mutate(value)
    },
  })

  const mutation = useMutation(
    orpc.guestbook.create.mutationOptions({
      onSuccess: ({ id }) => {
        props.onCreated?.(id)
        drafts?.discard('')
        form.reset({ body: '' })
        toast.add({ type: 'success', title: m.success_message_created() })
        void queryClient.invalidateQueries({ queryKey: orpc.guestbook.list.key() })
      },
      onError: (error) => {
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_create_message_failed()) })
      },
    }),
  )

  const isBusy = mutation.isPending

  return (
    <div className='flex flex-col-reverse gap-2'>
      <div className='flex items-center gap-3 text-sm text-muted-foreground'>
        {user ? (
          <>
            <UserAvatar id={user.id} name={user.name} avatarSeed={user.avatarSeed} author={user.role === 'admin'} />
            <span>{user.name}</span>
          </>
        ) : (
          <div className='flex items-center gap-2'>
            <span>{m.guestbook_signin_description()}</span>
            <span aria-hidden='true'>·</span>
            <SignIn />
          </div>
        )}
      </div>
      <form
        noValidate
        className='w-full'
        aria-busy={isBusy}
        onSubmit={async (event) => {
          event.preventDefault()
          await form.handleSubmit()
        }}
      >
        <InputGroup className='h-auto flex-col items-stretch overflow-hidden rounded-[14px] border-(--edge)'>
          <form.Field name='body'>
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={inputId} className='sr-only'>
                    {m.guestbook_placeholder()}
                  </FieldLabel>
                  <InputGroupTextarea
                    id={inputId}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => {
                      field.handleChange(event.target.value)
                      drafts?.update('', event.target.value)
                    }}
                    aria-invalid={isInvalid}
                    aria-describedby={isInvalid ? errorId : undefined}
                    placeholder={m.guestbook_placeholder()}
                    required
                    maxLength={GUESTBOOK_MESSAGE_MAX_LENGTH}
                    disabled={isBusy}
                    className='h-[calc(3lh+1.4rem)] min-h-0 flex-none resize-none rounded-none border-0 bg-transparent! px-[1.1rem] pt-4 pb-[.4rem] text-base! leading-[1.52] tracking-normal shadow-none focus-visible:ring-0'
                  />
                  {isInvalid && (
                    <FieldError
                      className='px-4'
                      id={errorId}
                      errors={field.state.meta.errors.map((error) => {
                        if (error && 'code' in error) {
                          if (error.code === 'too_small') return { message: m.error_message_cannot_be_empty() }
                          if (error.code === 'too_big') {
                            return { message: m.error_message_too_long({ limit: GUESTBOOK_MESSAGE_MAX_LENGTH }) }
                          }
                        }
                        return { message: m.error_something_went_wrong() }
                      })}
                    />
                  )}
                </Field>
              )
            }}
          </form.Field>
          <div className='flex items-center justify-between gap-2 px-3.5 pt-2.5 pb-3.5'>
            <form.Subscribe selector={(state) => state.values.body.length}>
              {(length) => (
                <p className='font-mono text-[.84rem]/[normal] text-muted-foreground'>
                  {length}/{GUESTBOOK_MESSAGE_MAX_LENGTH}
                </p>
              )}
            </form.Subscribe>
            <Button type='submit' disabled={isBusy} data-press='' className='min-h-10 bg-foreground text-background'>
              {mutation.isPending ? m.common_loading() : m.guestbook_message_submit()}
            </Button>
          </div>
        </InputGroup>
      </form>
    </div>
  )
}
