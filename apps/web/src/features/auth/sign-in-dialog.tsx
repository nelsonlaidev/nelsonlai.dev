import { SiGithub } from '@icons-pack/react-simple-icons'
import { ParaglideMessage } from '@inlang/paraglide-js-react'
import { UpdateAvatarInputSchema } from '@nelsonlaidev/api/schema/account'
import { authClient } from '@nelsonlaidev/auth/client'
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogPrimitive,
  DialogTitle,
} from '@nelsonlaidev/ui/components/dialog'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import * as z from 'zod'

import { primaryStyle } from '@/components/action-styles'
import { useAvatarMutation } from '@/features/account/account.queries'
import { VisitorPass } from '@/features/account/visitor-pass'
import { m } from '@/paraglide/messages'
import { getLocale, localizeUrl } from '@/paraglide/runtime'

import { getSignInProviders } from './auth.functions'

export const signInDialogHandle = DialogPrimitive.createHandle<unknown>()

const PROVIDERS = ['github', 'google'] as const

type Provider = (typeof PROVIDERS)[number]

const PendingAvatarSchema = z.object({
  time: z.number().int(),
  seed: UpdateAvatarInputSchema.shape.avatarSeed.unwrap(),
})

export function SignInDialog() {
  const [open, setOpen] = useState(false)
  const providers = useQuery({
    queryKey: ['auth', 'providers'],
    queryFn: async () => getSignInProviders(),
    enabled: open,
    staleTime: Infinity,
  })
  const available = PROVIDERS.filter((provider) => providers.data?.includes(provider))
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

      if (!error) return
    } catch {
      // Provider errors and network failures both invalidate this attempt.
    } finally {
      setPendingProvider(undefined)
    }

    try {
      sessionStorage.removeItem('pending-avatar')
    } catch {
      // Storage can be unavailable in private browsing.
    }
    toast.add({ type: 'error', title: m.error_sign_in_error() })
  }

  return (
    <Dialog handle={signInDialogHandle} onOpenChange={setOpen}>
      <DialogContent
        variant='panel'
        aria-busy={isPending}
        data-passport=''
        initialFocus={available.length > 0 ? firstProviderRef : undefined}
        className='inset-0 m-auto block h-fit max-h-[94dvh] w-[min(93vw,27.75rem)] max-w-none! translate-none overflow-y-auto overscroll-contain rounded-dialog border bg-background p-0 text-center text-base'
      >
        <VisitorPass preview={preview} onPreview={setPreview} />
        <div data-pass-controls='' className='px-8 pt-[.22rem] max-[801px]:px-[1.4rem] max-[801px]:pt-0'>
          <DialogHeader className='gap-0'>
            <DialogTitle className='text-center text-[1.85rem]/heading font-heading tracking-heading cjk:tracking-normal'>
              {m.common_sign_in()}
            </DialogTitle>
            <DialogDescription className='mx-auto mt-2 mb-[1.45rem] min-h-[3em] w-full max-w-[34ch] text-center text-base/normal text-balance text-copy'>
              {m.account_intro()}
            </DialogDescription>
          </DialogHeader>
          <div className='flex flex-col gap-[.7rem]'>
            {providers.isPending && <Spinner aria-label={m.common_loading()} />}
            {!providers.isPending && available.length === 0 && <output>{m.auth_sign_in_unavailable()}</output>}
            {available.map((provider) => {
              const first = provider === available[0]
              let icon = provider === 'github' ? <SiGithub aria-hidden='true' /> : <GoogleIcon />

              if (pendingProvider === provider) icon = <Spinner aria-hidden='true' />

              return (
                <Button
                  key={provider}
                  ref={first ? firstProviderRef : undefined}
                  className={cn(
                    'h-auto min-h-12 w-full gap-[.68rem] rounded-lg bg-clip-border px-[1.24rem] text-base font-medium tracking-label whitespace-normal cjk:tracking-normal [&_svg]:size-[1.12rem]!',
                    'hover:border-edge-hover motion-safe:active:transform-[translateY(1px)] motion-safe:active:not-aria-[haspopup]:translate-none',
                    'max-[921px]:px-3.75 max-[801px]:gap-2 max-[801px]:px-[.68rem] max-[801px]:text-compact max-[561px]:min-h-[2.85rem]',
                    'max-[371px]:flex-wrap max-[371px]:gap-x-[.42rem] max-[371px]:gap-y-1 max-[371px]:p-2',
                    first
                      ? primaryStyle
                      : 'border-edge bg-panel shadow-none hover:bg-[color-mix(in_srgb,var(--panel)_60%,var(--muted))]',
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
                    <small className='rounded-[.29rem] bg-current/11 px-[.35rem] py-[.12rem] text-[.72rem] max-[371px]:text-[.65rem]'>
                      {m.auth_sign_in_last_used()}
                    </small>
                  )}
                </Button>
              )
            })}
          </div>
          <div className='mt-3 min-h-[calc(1.5em+1.95rem)] pb-2 text-center text-[.83rem]/control text-balance text-muted-foreground max-[801px]:min-h-[calc(1.5em+1.75rem)]'>
            <ParaglideMessage
              message={m.auth_sign_in_notice}
              markup={{
                terms: ({ children }) => (
                  <DialogClose nativeButton={false} render={<Link to='/terms' className='text-foreground underline' />}>
                    {children}
                  </DialogClose>
                ),
                privacy: ({ children }) => (
                  <DialogClose
                    nativeButton={false}
                    render={<Link to='/privacy' className='text-foreground underline' />}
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
