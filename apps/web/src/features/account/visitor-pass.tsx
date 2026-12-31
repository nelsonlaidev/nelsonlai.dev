import type { Session } from '@nelsonlaidev/auth'

import { devices } from '@nelsonlaidev/devices'
import { VisitorPass as PassCard } from '@nelsonlaidev/devices/nl07'
import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
import { createRange } from '@nelsonlaidev/utils'
import { useHydrated } from '@tanstack/react-router'
import { PencilIcon, ShuffleIcon } from 'lucide-react'
import { useState } from 'react'

import { primaryActionStyle } from '@/components/action-styles'
import { UserAvatar } from '@/components/user-avatar'
import { avatarColor, avatarSeed, defaultAvatarSeed, visitorColors, visitorSprites } from '@/lib/pixel-avatar'
import { m } from '@/paraglide/messages'

import { useAvatarMutation } from './account.queries'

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

  const mutation = useAvatarMutation()

  function showFaces(first: number, palette: number) {
    setFaces(
      createRange(12).map((i) =>
        avatarSeed((first + i) % visitorSprites.length, (palette + i * 5) % visitorColors.length),
      ),
    )
  }

  function save() {
    if (mutation.isPending) return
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
    <PassCard name={name} label={m.account_pass()} passNumber={user?.passNumber}>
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
              disabled={mutation.isPending}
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
            disabled={mutation.isPending}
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

          <fieldset disabled={mutation.isPending} className='my-4 grid grid-cols-8' aria-label={m.account_color()}>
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
    </PassCard>
  )
}
