import type { Session } from '@detent/auth'

import { authClient } from '@detent/auth/client'
import { DISPLAY_NAME_MAX_LENGTH, UpdateNameInputSchema } from '@detent/auth/schema'
import { Button } from '@detent/ui/components/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@detent/ui/components/field'
import { Input } from '@detent/ui/components/input'
import { Spinner } from '@detent/ui/components/spinner'
import { toast } from '@detent/ui/components/toast'
import { css } from '@detent/ui/css'
import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { useEffect, useId, useRef } from 'react'

import { useSignOut } from '@/features/auth/use-sign-out'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { VisitorPass } from './visitor-pass'

type ProfileProps = {
  user: Session['user']
  draft?: string
  onStatusChange: (status: 'saved' | 'dirty' | 'local', draft?: string) => void
}

export function Profile(props: ProfileProps) {
  const { user, draft, onStatusChange } = props
  const { name } = user
  const createdAt = useFormattedDate(user.createdAt)
  const { signOut, isSigningOut } = useSignOut()
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const errorId = `${inputId}-error`
  const router = useRouter()
  const { refetch } = authClient.useSession()
  const queryClient = useQueryClient()
  const mutation = useMutation(
    orpc.account.updateName.mutationOptions({
      onSuccess: async (_data, input) => {
        form.reset({ name: input.name.trim() })
        onStatusChange('saved')
        toast.add({ type: 'success', title: m.success_name_updated() })
        void queryClient.invalidateQueries({ queryKey: orpc.comments.key() })
        void queryClient.invalidateQueries({ queryKey: orpc.guestbook.key() })
        void queryClient.invalidateQueries({ queryKey: orpc.admin.key() })

        try {
          await refetch()
          await router.invalidate()
        } catch {
          toast.add({ type: 'error', title: m.error_something_went_wrong() })
        }
      },
      onError: (error) => {
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_update_name_failed()) })
      },
    }),
  )

  const form = useForm({
    defaultValues: {
      name: draft ?? name,
    },
    validators: {
      onSubmit: UpdateNameInputSchema,
    },
    onSubmit: ({ value }) => {
      if (mutation.isPending) return
      inputRef.current?.focus({ preventScroll: true })

      mutation.mutate(value)
    },
  })

  useEffect(() => {
    if (draft === undefined && !form.state.isDirty && !mutation.isPending && form.state.values.name !== name) {
      form.reset({ name })
    }
  }, [draft, form, name, mutation.isPending])

  return (
    <section aria-label={m.account_profile()}>
      <VisitorPass user={user} />
      <form
        noValidate
        aria-busy={mutation.isPending}
        className={css({
          display: 'grid',
          gap: '[.6rem]',
          alignItems: 'flex-end',
          gridTemplateColumns: 'minmax(0, 1fr) auto',
          marginBottom: '4',
          '& label': { fontSize: '[.92rem]', fontWeight: '[540]' },
        })}
        onSubmit={async (event) => {
          event.preventDefault()
          await form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field name='name'>
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={inputId}>{m.account_display_name()}</FieldLabel>
                  <Input
                    id={inputId}
                    ref={inputRef}
                    name={field.name}
                    autoComplete='name'
                    required
                    dir='auto'
                    className={css({
                      borderRadius: 'lg',
                      minWidth: '0',
                      height: '[calc(1.3rem + 26px)]',
                      paddingInline: '[.65rem]',
                      fontSize: 'md',
                      lineHeight: 'body',
                      backgroundColor: 'panel',
                    })}
                    maxLength={DISPLAY_NAME_MAX_LENGTH}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => {
                      const value = event.target.value
                      field.handleChange(value)

                      if (value.trim() === name) onStatusChange('local')
                      else onStatusChange('dirty', value)
                    }}
                    aria-invalid={isInvalid}
                    aria-describedby={isInvalid ? errorId : undefined}
                    readOnly={mutation.isPending}
                  />
                  {isInvalid && (
                    <FieldError
                      id={errorId}
                      errors={field.state.meta.errors.map((error) => {
                        if (error && 'code' in error) {
                          if (error.code === 'too_small') return { message: m.error_name_cannot_be_empty() }
                          if (error.code === 'too_big') return { message: m.error_name_too_long() }
                        }
                        return { message: m.error_something_went_wrong() }
                      })}
                    />
                  )}
                </Field>
              )
            }}
          </form.Field>
        </FieldGroup>
        <form.Subscribe selector={(state) => state.values.name}>
          {(value) => (
            <Button
              data-press=''
              className={css({
                borderRadius: 'lg',
                minHeight: '[2.65rem]',
                marginBottom: '0.5',
                paddingInline: '4',
                color: 'background',
                fontSize: 'md',
                lineHeight: 'body',
                backgroundColor: 'foreground',
                _hover: { backgroundColor: 'foreground/90' },
                _disabled: { opacity: 0.43 },
                _mobile: { minWidth: '[4.07rem]', fontSize: '[.94rem]' },
              })}
              type='submit'
              disabled={mutation.isPending || !value.trim() || value.trim() === name}
            >
              {mutation.isPending && <Spinner data-icon='inline-start' aria-hidden='true' />}
              {m.common_save()}
            </Button>
          )}
        </form.Subscribe>
      </form>
      <dl
        className={css({
          display: 'grid',
          gap: '3',
          borderBlockWidth: '1px',
          paddingBlock: '4',
          fontSize: '[.92rem]',
          overflowWrap: 'anywhere',
        })}
      >
        <div
          className={css({
            display: 'flex',
            justifyContent: 'space-between',
            columnGap: '3',
            rowGap: '1',
            flexWrap: 'wrap',
          })}
        >
          <dt className={css({ color: 'muted-foreground' })}>{m.account_email()}</dt>
          <dd dir='auto'>{user.email}</dd>
        </div>
        <div
          className={css({
            display: 'flex',
            justifyContent: 'space-between',
            columnGap: '3',
            rowGap: '1',
            flexWrap: 'wrap',
          })}
        >
          <dt className={css({ color: 'muted-foreground' })}>{m.account_account_created()}</dt>
          <dd>{createdAt ?? '–'}</dd>
        </div>
      </dl>
      <Button
        type='button'
        className={css({ marginTop: '4' })}
        variant='outline'
        disabled={isSigningOut}
        onClick={() => {
          void signOut()
        }}
      >
        {m.common_sign_out()}
      </Button>
    </section>
  )
}
