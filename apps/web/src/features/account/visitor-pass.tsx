import type { Session } from '@nelsonlaidev/auth'

import { authClient } from '@nelsonlaidev/auth/client'
import { devices } from '@nelsonlaidev/brand/devices'
import { Logo } from '@nelsonlaidev/brand/logo'
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useHydrated, useRouter } from '@tanstack/react-router'
import { PencilIcon, ShuffleIcon } from 'lucide-react'
import { useRef, useState } from 'react'

import { primaryActionStyle } from '@/components/action-styles'
import { UserAvatar } from '@/components/user-avatar'
import { useDeviceEntry } from '@/features/pages/use-device-entry'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { avatarColor, avatarSeed, defaultAvatarSeed, visitorColors, visitorSprites } from '@/lib/pixel-avatar'
import { m } from '@/paraglide/messages'

type VisitorPassProps = {
  user?: Session['user']
  preview?: number | null
  onPreview?: (seed: number | null) => void
}

export function VisitorPass(props: VisitorPassProps) {
  const { user, preview, onPreview } = props
  const hydrated = useHydrated()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<number | null>(null)
  const [faces, setFaces] = useState<number[]>([])
  const name = user?.name ?? m.account_guest_visitor()
  const author = user?.role === 'admin'
  const fallback = user ? defaultAvatarSeed(user.id) : 0
  const seed = user?.avatarSeed ?? preview ?? fallback
  const selected = draft ?? fallback
  const sprite = selected % visitorSprites.length
  const color = avatarColor(selected)

  const stageRef = useRef<HTMLDivElement>(null)
  useDeviceEntry(stageRef, 'pass')

  const mutation = useAvatarMutation()

  function showFaces(first: number, palette: number) {
    setFaces(
      Array.from({ length: 12 }, (_, i) =>
        avatarSeed((first + i) % visitorSprites.length, (palette + i * 5) % visitorColors.length),
      ),
    )
  }

  function save() {
    if (user) {
      mutation.mutate(
        { avatarSeed: draft },
        {
          onSuccess: () => {
            setOpen(false)
          },
        },
      )
      return
    }

    onPreview?.(draft)
    setOpen(false)
  }

  const avatar = (
    <UserAvatar
      data-pass-avatar=''
      name={name}
      id={user?.id}
      avatarSeed={user ? user.avatarSeed : seed}
      author={author}
      className='size-[4.7em] rounded-[.72em] after:block after:rounded-[inherit] after:border-0 after:mix-blend-normal after:shadow-[inset_0_0_0_1px_#0002]'
    />
  )

  return (
    <div
      ref={stageRef}
      data-pass-stage=''
      className='@container relative isolate mx-auto grid w-full max-w-88 place-items-center px-4 pt-[1.35rem] pb-[1.6rem]'
    >
      <div
        data-pass-card=''
        className='relative flex aspect-[1.92] w-full rounded-[1.05em] border border-white bg-[linear-gradient(115deg,#f9f9f8,#e6e6e4_53%,#f5f5f3)] text-left text-[4.45cqw] leading-normal text-[#212123] shadow-[0_.09em_.03em_#aaa,0_.17em_.06em_#8a8a8a,0_.24em_.1em_#2525264a,0_1.1em_1.4em_-.48em_#1c1c1d54,0_.25em_.5em_#1111]'
      >
        <div className='pointer-events-none absolute inset-0 rounded-[inherit] bg-[repeating-radial-gradient(ellipse_80%_119%_at_103%_86%,transparent_0_.21em,#53535312_.24em_.265em,transparent_.28em_.35em)] mask-[linear-gradient(103deg,transparent_32%,black_82%)]' />
        <div className='relative flex w-[85%] flex-col justify-between px-[1.25em] py-[1.12em]'>
          <div className='flex items-center gap-[.6em] text-[.91em] font-strong tracking-subheading [&_svg]:h-[1.2em]! [&_svg]:w-[2.2em]!'>
            <Logo variant='light' /> nelsonlai.dev{' '}
            <span className='ml-auto font-mono text-[.82em]/[1.2] font-emphasis tracking-normal'>
              {devices.nl07.code}
            </span>
          </div>

          <div className='flex items-center gap-[1.1em]'>
            <Dialog
              open={open}
              onOpenChange={(next, details) => {
                if (mutation.isPending) {
                  details.cancel()
                  return
                }

                if (next) {
                  setDraft(user?.avatarSeed ?? preview ?? null)
                  showFaces(seed % visitorSprites.length, avatarColor(seed))
                }
                setOpen(next)
              }}
            >
              <DialogTrigger
                className='group relative shrink-0'
                disabled={!hydrated}
                aria-label={m.account_update_avatar()}
                title={m.account_update_avatar()}
              >
                {avatar}
                <span className='absolute right-[-0.43em] bottom-[-0.33em] rounded-full border-2 border-[#eee] bg-[#202022] p-[.32em] text-white group-hover:bg-[#d94712]'>
                  <PencilIcon aria-hidden='true' className='size-[.92em]' />
                </span>
              </DialogTrigger>
              <DialogContent
                variant='panel'
                data-picker=''
                initialFocus={() => document.querySelector<HTMLButtonElement>('[data-picker] [aria-pressed=true]')}
                className='inset-0 m-auto block h-fit max-h-[92dvh] w-[min(94vw,25rem)] max-w-none! translate-none overflow-y-auto overscroll-contain rounded-dialog border bg-background px-[1.45rem] pt-5 pb-[1.1rem] text-base max-[401px]:p-[.9rem_1rem]'
              >
                <DialogTitle className='flex min-h-10 items-center text-xl leading-heading font-[590] tracking-heading'>
                  {m.account_choose_avatar()}
                </DialogTitle>

                <div className='mt-[.65rem] mb-4 flex flex-wrap items-center gap-[.7rem] border-y py-[.9rem] max-[401px]:gap-[.45rem]'>
                  <UserAvatar
                    id={user?.id}
                    author={author}
                    avatarSeed={user ? draft : selected}
                    name={name}
                    className='size-[3.55rem] rounded-control'
                  />
                  <span className='font-mono text-[.78rem]/[normal] font-book text-copy max-[401px]:text-[.7rem]'>
                    {devices.nl07.code} · {String(selected + 1).padStart(4, '0')}
                  </span>
                  <button
                    type='button'
                    className='ml-auto flex min-h-11 items-center gap-[.42rem] text-[.88rem]'
                    onClick={() => {
                      showFaces((faces[0] ?? 0) + 12, color)
                    }}
                  >
                    <ShuffleIcon aria-hidden='true' className='size-4 shrink-0' />
                    {m.account_more()}
                  </button>
                </div>

                <fieldset
                  className='grid grid-cols-6 gap-[.43rem] max-[401px]:gap-[.22rem]'
                  aria-label={m.account_avatar()}
                >
                  {faces.map((value) => {
                    const face = value % visitorSprites.length
                    const label = `${m.account_choose_avatar()} ${String(value + 1).padStart(4, '0')}`

                    return (
                      <button
                        key={face}
                        type='button'
                        aria-label={label}
                        aria-pressed={value === selected}
                        className='aspect-square rounded-control p-0.75 hover:bg-edge aria-pressed:ring-2 aria-pressed:ring-foreground'
                        onClick={() => {
                          setDraft(value)
                        }}
                      >
                        <UserAvatar name={label} avatarSeed={value} className='aspect-square size-full rounded-[6px]' />
                      </button>
                    )
                  })}
                </fieldset>

                <fieldset className='my-4 grid grid-cols-8' aria-label={m.account_color()}>
                  {visitorColors.map((hex, i) => (
                    <button
                      key={hex}
                      type='button'
                      aria-pressed={color === i}
                      aria-label={`${m.account_color()} ${String(i + 1)} · ${hex}`}
                      className='grid min-h-[2.38rem] place-items-center rounded-full'
                      onClick={() => {
                        const next = avatarSeed(sprite, i)
                        const index = faces.findIndex((seed) => seed % visitorSprites.length === sprite)
                        if (index !== -1) setFaces(faces.with(index, next))
                        setDraft(next)
                      }}
                    >
                      <span
                        className='size-[1.55rem] rounded-full border border-[#0001] outline-offset-2 outline-foreground in-aria-pressed:outline-2 max-[401px]:size-[1.35rem]'
                        style={{ backgroundColor: hex }}
                      />
                    </button>
                  ))}
                </fieldset>

                <div className='flex items-center justify-between border-t pt-4 [&_button]:min-h-[2.7rem]!'>
                  <button
                    type='button'
                    className='text-detail disabled:opacity-50'
                    disabled={mutation.isPending}
                    onClick={() => {
                      setDraft(null)
                      showFaces(fallback % visitorSprites.length, avatarColor(fallback))
                    }}
                  >
                    {m.account_restore()}
                  </button>
                  <Button
                    disabled={mutation.isPending}
                    className={cn(
                      primaryActionStyle,
                      'min-w-[5.7rem] bg-clip-border text-[.93rem]! leading-normal motion-safe:active:not-aria-[haspopup]:translate-none',
                    )}
                    aria-busy={mutation.isPending}
                    onClick={save}
                  >
                    {mutation.isPending && <Spinner aria-hidden='true' data-icon='inline-start' />}
                    {m.common_save()}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <div className='min-w-0'>
              <small className='block font-mono text-[.82em]/[1.2] font-emphasis tracking-normal text-[#535353]'>
                {m.account_pass()}
              </small>
              <strong
                dir='auto'
                className='mt-[.13em] block truncate text-[1.55em]/[1.27] font-[620] tracking-[-.055em]'
              >
                {name}
              </strong>
            </div>
          </div>

          <div
            data-pass-serial=''
            className='flex items-center gap-[.9em] font-mono text-[.78em]/[1.2] font-emphasis tracking-normal whitespace-nowrap'
          >
            <span className='h-[1.6em] w-[40%] bg-[repeating-linear-gradient(90deg,#202020_0_1px,transparent_1px_3px,#202020_3px_5px,transparent_5px_7px,#202020_7px_8px,transparent_8px_9px,#202020_9px_12px,transparent_12px_13px,#202020_13px_14px,transparent_14px_17px)]' />
            HK · 07 · {user?.passNumber ? String(user.passNumber).padStart(6, '0') : '------'}
            <span className='ml-auto size-[2em] rounded-full bg-[repeating-linear-gradient(132deg,transparent_0_1px,#fff7_1px_2px),conic-gradient(#ccfbff,#ecadce,#a598cc,#c6faed,#fbef96,#ccfbff)] shadow-[inset_0_0_0_1px_#0002] outline outline-[#fff7]' />
          </div>
        </div>
        <div className='flex w-[15%] flex-col items-center justify-between rounded-r-[1em] border-l border-dashed border-[#9c411a91] bg-[linear-gradient(130deg,#ff814b,#ff561b_68%,#fa4f0c)] py-[1em] shadow-[inset_1px_0_#ffffff75]'>
          <span className='size-[1.37em] bg-[repeating-linear-gradient(115deg,#252525_0_.13em,transparent_.13em_.31em)]' />
          <span className='font-mono text-[.82em]/[1.2] font-[580] tracking-normal [writing-mode:vertical-rl]'>
            Nelson Lai
          </span>
          <span className='h-[.48em] w-[1.72em] rounded-full bg-[#babbb9] shadow-[inset_0_.2em_.18em_#0008,0_1px_#fff6]' />
        </div>
      </div>
    </div>
  )
}

export function useAvatarMutation() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { refetch } = authClient.useSession()

  return useMutation(
    orpc.account.updateAvatar.mutationOptions({
      onSuccess: async () => {
        await Promise.all([
          refetch(),
          router.invalidate(),
          ...[orpc.guestbook.key(), orpc.comments.key(), orpc.admin.key()].map(async (queryKey) =>
            queryClient.invalidateQueries({ queryKey }),
          ),
        ])

        toast.add({ type: 'success', title: m.success_avatar_updated() })
      },
      onError: (error) => {
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_update_avatar_failed()) })
      },
    }),
  )
}
