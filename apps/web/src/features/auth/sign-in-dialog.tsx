import { UpdateAvatarInputSchema } from '@detent/api/schema/account'
import { authClient } from '@detent/auth/client'
import { Button } from '@detent/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogPrimitive,
  DialogTitle,
} from '@detent/ui/components/dialog'
import { Spinner } from '@detent/ui/components/spinner'
import { toast } from '@detent/ui/components/toast'
import { css, cx } from '@detent/ui/css'
import { SiGithub } from '@icons-pack/react-simple-icons'
import { ParaglideMessage } from '@inlang/paraglide-js-react'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import * as z from 'zod'

import { primaryStyle } from '@/components/action-styles'
import { useAvatarMutation, VisitorPass } from '@/features/account/visitor-pass'
import { m } from '@/paraglide/messages'
import { getLocale, localizeUrl } from '@/paraglide/runtime'

export const signInDialogHandle = DialogPrimitive.createHandle<unknown>()

const PROVIDERS = ['github', 'google'] as const

type Provider = (typeof PROVIDERS)[number]

const PendingAvatarSchema = z.object({
  time: z.number().int(),
  seed: UpdateAvatarInputSchema.shape.avatarSeed.unwrap(),
})

export function SignInDialog() {
  const [preview, setPreview] = useState<number | null>(null)
  const [pendingProvider, setPendingProvider] = useState<Provider>()
  const isPending = pendingProvider !== undefined
  const firstProviderRef = useRef<HTMLButtonElement>(null)
  const lastMethod = authClient.getLastUsedLoginMethod()

  const { data: session, isPending: checkingSession } = authClient.useSession()
  const { mutate: saveAvatar } = useAvatarMutation()

  useEffect(() => {
    if (checkingSession) return

    try {
      const pending = sessionStorage.getItem('pending-avatar')
      if (!pending) return

      sessionStorage.removeItem('pending-avatar')
      if (!session || session.user.role === 'admin') return

      const { time, seed } = PendingAvatarSchema.parse(JSON.parse(pending))
      const age = Date.now() - time

      if (age >= 0 && age < 600_000) saveAvatar({ avatarSeed: seed })
    } catch {
      // The profile editor remains available if a browser drops the draft during OAuth.
    }
  }, [checkingSession, session, saveAvatar])

  async function handleSignIn(provider: Provider) {
    if (isPending) return

    setPendingProvider(provider)

    try {
      if (preview === null) {
        sessionStorage.removeItem('pending-avatar')
      } else {
        sessionStorage.setItem('pending-avatar', JSON.stringify({ seed: preview, time: Date.now() }))
      }
    } catch {
      // OAuth works even when browser storage is disabled.
    }

    try {
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: localizeUrl(new URL(globalThis.location.href), { locale: getLocale() }).href,
      })

      if (error) {
        toast.add({ type: 'error', title: m.error_sign_in_error() })
      }
    } catch {
      toast.add({ type: 'error', title: m.error_sign_in_error() })
    } finally {
      setPendingProvider(undefined)
    }
  }

  return (
    <Dialog handle={signInDialogHandle}>
      <DialogContent
        variant='panel'
        aria-busy={isPending}
        data-passport=''
        initialFocus={firstProviderRef}
        className={css({
          display: 'block',
          inset: '0',
          translate: 'none',
          borderRadius: '[1.25rem]',
          borderWidth: '1px',
          maxWidth: '[none]',
          width: '[min(93vw, 27.75rem)]',
          height: 'fit',
          maxHeight: '[94dvh]',
          margin: 'auto',
          padding: '0',
          fontSize: 'md',
          lineHeight: 'body',
          textAlign: 'center',
          backgroundColor: 'background',
          overscrollBehavior: 'contain',
          overflowY: 'auto',
        })}
      >
        <VisitorPass preview={preview} onPreview={setPreview} />
        <div
          data-pass-controls=''
          className={css({
            paddingInline: '8',
            paddingTop: '[.22rem]',
            _mobile: { paddingInline: '[1.4rem]', paddingTop: '0' },
          })}
        >
          <DialogHeader className={css({ gap: '0' })}>
            <DialogTitle
              className={css({
                fontSize: '[1.85rem]',
                fontWeight: 'heading',
                letterSpacing: 'heading',
                lineHeight: 'heading',
                textAlign: 'center',
                _cjk: { letterSpacing: 'normal' },
              })}
            >
              {m.common_sign_in()}
            </DialogTitle>
            <DialogDescription
              className={css({
                maxWidth: '[34ch]',
                width: 'full',
                minHeight: '[3em]',
                marginInline: 'auto',
                marginBottom: '[1.45rem]',
                marginTop: '2',
                color: 'copy',
                textWrap: 'balance',
                fontSize: 'md',
                lineHeight: 'body',
                textAlign: 'center',
              })}
            >
              {m.account_intro()}
            </DialogDescription>
          </DialogHeader>
          <div className={css({ display: 'flex', gap: '[.7rem]', flexDirection: 'column' })}>
            {PROVIDERS.map((provider) => {
              const first = provider === PROVIDERS[0]
              let icon = provider === 'github' ? <SiGithub aria-hidden='true' /> : <GoogleIcon />

              if (pendingProvider === provider) icon = <Spinner aria-hidden='true' />

              return (
                <Button
                  key={provider}
                  ref={first ? firstProviderRef : undefined}
                  className={cx(
                    css({
                      gap: '[.68rem]',
                      borderRadius: 'lg',
                      width: 'full',
                      height: 'auto',
                      minHeight: '12',
                      paddingInline: '[1.24rem]',
                      fontSize: 'md',
                      fontWeight: 'medium',
                      letterSpacing: 'label',
                      lineHeight: 'body',
                      backgroundClip: 'border-box',
                      whiteSpace: 'normal',
                      _cjk: { letterSpacing: 'normal' },
                      '& svg': { boxSize: '[1.12rem]' },
                      '&:active:not([aria-haspopup])': { translate: 'none' },
                      _motionSafe: { _active: { transform: 'translateY(1px)' } },
                      _below921: { paddingInline: '3.75' },
                      _mobile: { gap: '2', paddingInline: '[.68rem]', fontSize: 'compact' },
                      _below561: { minHeight: '[2.85rem]' },
                      '@media (width < 371px)': { columnGap: '[.42rem]', rowGap: '1', padding: '2', flexWrap: 'wrap' },
                    }),
                    first
                      ? primaryStyle
                      : css({
                          borderColor: 'edge',
                          backgroundColor: 'panel',
                          boxShadow: 'none',
                          _hover: {
                            borderColor: 'edge-hover',
                            backgroundColor: '[color-mix(in srgb, {colors.panel} 60%, {colors.muted})]',
                          },
                        }),
                  )}
                  size='lg'
                  variant={first ? 'default' : 'outline'}
                  disabled={isPending}
                  onClick={() => {
                    void handleSignIn(provider)
                  }}
                >
                  {icon}
                  <span>{m.auth_sign_in_continue_with({ provider: provider === 'github' ? 'GitHub' : 'Google' })}</span>
                  {lastMethod === provider && (
                    <small
                      className={css({
                        borderRadius: '[.29rem]',
                        paddingInline: '[.35rem]',
                        paddingBlock: '[.12rem]',
                        fontSize: '[.72rem]',
                        backgroundColor: 'current/11',
                        '@media (width < 371px)': { fontSize: '[.65rem]' },
                      })}
                    >
                      {m.auth_sign_in_last_used()}
                    </small>
                  )}
                </Button>
              )
            })}
          </div>
          <div
            className={css({
              minHeight: '[calc(1.5em + 1.95rem)]',
              marginTop: '3',
              paddingBottom: '2',
              color: 'muted-foreground',
              textWrap: 'balance',
              fontSize: '[.83rem]',
              lineHeight: 'control',
              textAlign: 'center',
              _mobile: { minHeight: '[calc(1.5em + 1.75rem)]' },
            })}
          >
            <ParaglideMessage
              message={m.auth_sign_in_notice}
              markup={{
                terms: ({ children }) => (
                  <DialogClose
                    nativeButton={false}
                    render={
                      <Link to='/terms' className={css({ color: 'foreground', textDecorationLine: 'underline' })} />
                    }
                  >
                    {children}
                  </DialogClose>
                ),
                privacy: ({ children }) => (
                  <DialogClose
                    nativeButton={false}
                    render={
                      <Link to='/privacy' className={css({ color: 'foreground', textDecorationLine: 'underline' })} />
                    }
                  >
                    {children}
                  </DialogClose>
                ),
              }}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function GoogleIcon() {
  return (
    <svg aria-hidden='true' version='1.1' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'>
      <path
        fill='#EA4335'
        d='M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'
      />
      <path
        fill='#4285F4'
        d='M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'
      />
      <path
        fill='#FBBC05'
        d='M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'
      />
      <path
        fill='#34A853'
        d='M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z'
      />
      <path fill='none' d='M0 0h48v48H0z' />
    </svg>
  )
}
