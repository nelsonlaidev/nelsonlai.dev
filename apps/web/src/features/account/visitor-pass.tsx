import type { Session } from '@detent/auth'

import { authClient } from '@detent/auth/client'
import { Button } from '@detent/ui/components/button'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@detent/ui/components/dialog'
import { Logo } from '@detent/ui/components/logo'
import { Spinner } from '@detent/ui/components/spinner'
import { toast } from '@detent/ui/components/toast'
import { css, cx } from '@detent/ui/css'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useHydrated, useRouter } from '@tanstack/react-router'
import { PencilIcon, ShuffleIcon } from 'lucide-react'
import { useRef, useState } from 'react'

import { primaryActionStyle } from '@/components/action-styles'
import { UserAvatar } from '@/components/user-avatar'
import { useDeviceEntry } from '@/features/pages/use-device-entry'
import { devices } from '@/lib/devices'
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
      className={css({
        borderRadius: '[.72em]',
        boxSize: '[4.7em]',
        _after: {
          display: 'block',
          borderRadius: 'inherit',
          borderWidth: '0px',
          boxShadow: '[inset 0 0 0 1px #0002]',
          mixBlendMode: 'normal',
          content: '""',
        },
      })}
    />
  )

  return (
    <div
      ref={stageRef}
      data-pass-stage=''
      className={css({
        containerType: 'inline-size',
        display: 'grid',
        position: 'relative',
        maxWidth: '[22rem]',
        width: 'full',
        marginInline: 'auto',
        paddingInline: '4',
        paddingBottom: '[1.6rem]',
        paddingTop: '[1.35rem]',
        isolation: 'isolate',
        placeItems: 'center',
      })}
    >
      <div
        data-pass-card=''
        className={css({
          display: 'flex',
          position: 'relative',
          aspectRatio: '[1.92]',
          borderColor: 'white',
          borderRadius: '[1.05em]',
          borderWidth: '1px',
          width: 'full',
          color: 'visitorPass.ink',
          fontSize: '[4.45cqw]',
          lineHeight: 'body',
          textAlign: 'left',
          backgroundImage: '[linear-gradient(115deg, #f9f9f8, #e6e6e4 53%, #f5f5f3)]',
          boxShadow:
            '[0 .09em .03em #aaa, 0 .17em .06em #8a8a8a, 0 .24em .1em #2525264a, 0 1.1em 1.4em -.48em #1c1c1d54, 0 .25em .5em #1111]',
        })}
      >
        <div
          className={css({
            inset: '0',
            position: 'absolute',
            borderRadius: 'inherit',
            backgroundImage:
              '[repeating-radial-gradient(ellipse 80% 119% at 103% 86%, transparent 0 .21em, #53535312 .24em .265em, transparent .28em .35em)]',
            maskImage: '[linear-gradient(103deg, transparent 32%, black 82%)]',
            pointerEvents: 'none',
          })}
        />
        <div
          className={css({
            display: 'flex',
            position: 'relative',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '[85%]',
            paddingInline: '[1.25em]',
            paddingBlock: '[1.12em]',
          })}
        >
          <div
            className={css({
              display: 'flex',
              gap: '[.6em]',
              alignItems: 'center',
              fontSize: '[.91em]',
              fontWeight: 'strong',
              letterSpacing: 'subheading',
              '& svg': { width: '[2.2em]', height: '[1.2em]' },
            })}
          >
            <Logo variant='light' /> nelsonlai.dev{' '}
            <span
              className={css({
                marginLeft: 'auto',
                fontFamily: 'mono',
                fontSize: '[.82em]',
                fontWeight: 'emphasis',
                letterSpacing: 'normal',
                lineHeight: '[1.2]',
              })}
            >
              {devices.nl07.code}
            </span>
          </div>

          <div className={css({ display: 'flex', gap: '[1.1em]', alignItems: 'center' })}>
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
                className={cx('group', css({ position: 'relative', flexShrink: '0' }))}
                disabled={!hydrated}
                aria-label={m.account_update_avatar()}
                title={m.account_update_avatar()}
              >
                {avatar}
                <span
                  className={css({
                    position: 'absolute',
                    bottom: '[-0.33em]',
                    right: '[-0.43em]',
                    borderColor: 'neutral.pearl',
                    borderRadius: 'full',
                    borderWidth: '2px',
                    padding: '[.32em]',
                    color: 'white',
                    backgroundColor: 'visitorPass.button',
                    _groupHover: { backgroundColor: 'visitorPass.hover' },
                  })}
                >
                  <PencilIcon aria-hidden='true' className={css({ boxSize: '[.92em]' })} />
                </span>
              </DialogTrigger>
              <DialogContent
                variant='panel'
                data-picker=''
                initialFocus={() => document.querySelector<HTMLButtonElement>('[data-picker] [aria-pressed=true]')}
                className={css({
                  display: 'block',
                  inset: '0',
                  translate: 'none',
                  borderRadius: '[1.25rem]',
                  borderWidth: '1px',
                  maxWidth: '[none]',
                  width: '[min(94vw, 25rem)]',
                  height: 'fit',
                  maxHeight: '[92dvh]',
                  margin: 'auto',
                  paddingInline: '[1.45rem]',
                  paddingBottom: '[1.1rem]',
                  paddingTop: '5',
                  fontSize: 'md',
                  lineHeight: 'body',
                  backgroundColor: 'background',
                  overscrollBehavior: 'contain',
                  overflowY: 'auto',
                  '@media (width < 401px)': { padding: '[.9rem 1rem]' },
                })}
              >
                <DialogTitle
                  className={css({
                    display: 'flex',
                    alignItems: 'center',
                    minHeight: '10',
                    fontSize: 'xl',
                    fontWeight: '[590]',
                    letterSpacing: 'heading',
                    lineHeight: 'heading',
                  })}
                >
                  {m.account_choose_avatar()}
                </DialogTitle>

                <div
                  className={css({
                    display: 'flex',
                    gap: '[.7rem]',
                    alignItems: 'center',
                    borderBlockWidth: '1px',
                    marginBottom: '4',
                    marginTop: '[.65rem]',
                    paddingBlock: '[.9rem]',
                    flexWrap: 'wrap',
                    '@media (width < 401px)': { gap: '[.45rem]' },
                  })}
                >
                  <UserAvatar
                    id={user?.id}
                    author={author}
                    avatarSeed={user ? draft : selected}
                    name={name}
                    className={css({ borderRadius: 'control', boxSize: '[3.55rem]' })}
                  />
                  <span
                    className={css({
                      color: 'copy',
                      fontFamily: 'mono',
                      fontSize: '[.78rem]',
                      fontWeight: 'book',
                      lineHeight: 'normal',
                      '@media (width < 401px)': { fontSize: '[.7rem]' },
                    })}
                  >
                    {devices.nl07.code} · {String(selected + 1).padStart(4, '0')}
                  </span>
                  <button
                    type='button'
                    className={css({
                      display: 'flex',
                      gap: '[.42rem]',
                      alignItems: 'center',
                      minHeight: '11',
                      marginLeft: 'auto',
                      fontSize: '[.88rem]',
                    })}
                    onClick={() => {
                      showFaces((faces[0] ?? 0) + 12, color)
                    }}
                  >
                    <ShuffleIcon aria-hidden='true' className={css({ flexShrink: '0', boxSize: '4' })} />
                    {m.account_more()}
                  </button>
                </div>

                <fieldset
                  className={css({
                    display: 'grid',
                    gap: '[.43rem]',
                    gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
                    '@media (width < 401px)': { gap: '[.22rem]' },
                  })}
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
                        className={css({
                          aspectRatio: 'square',
                          borderRadius: 'control',
                          padding: '0.75',
                          _hover: { backgroundColor: 'var(--edge)' },
                          _pressed: { boxShadow: '[0 0 0 2px {colors.foreground}]' },
                        })}
                        onClick={() => {
                          setDraft(value)
                        }}
                      >
                        <UserAvatar
                          name={label}
                          avatarSeed={value}
                          className={css({ aspectRatio: 'square', borderRadius: '[6px]', boxSize: 'full' })}
                        />
                      </button>
                    )
                  })}
                </fieldset>

                <fieldset
                  className={css({
                    display: 'grid',
                    gridTemplateColumns: 'repeat(8, minmax(0, 1fr))',
                    marginBlock: '4',
                  })}
                  aria-label={m.account_color()}
                >
                  {visitorColors.map((hex, i) => (
                    <button
                      key={hex}
                      type='button'
                      aria-pressed={color === i}
                      aria-label={`${m.account_color()} ${String(i + 1)} · ${hex}`}
                      className={css({
                        display: 'grid',
                        borderRadius: 'full',
                        minHeight: '[2.38rem]',
                        placeItems: 'center',
                      })}
                      onClick={() => {
                        const next = avatarSeed(sprite, i)
                        const index = faces.findIndex((seed) => seed % visitorSprites.length === sprite)
                        if (index !== -1) setFaces(faces.with(index, next))
                        setDraft(next)
                      }}
                    >
                      <span
                        className={css({
                          borderColor: 'overlay.hairline',
                          outlineOffset: '[2px]',
                          borderRadius: 'full',
                          borderWidth: '1px',
                          boxSize: '[1.55rem]',
                          outlineColor: 'foreground',
                          ':where([aria-pressed=true]) &': { outlineWidth: '2px', outlineStyle: 'solid' },
                          '@media (width < 401px)': { boxSize: '[1.35rem]' },
                        })}
                        style={{ backgroundColor: hex }}
                      />
                    </button>
                  ))}
                </fieldset>

                <div
                  className={css({
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTopWidth: '1px',
                    paddingTop: '4',
                    '& button': { minHeight: '[2.7rem]' },
                  })}
                >
                  <button
                    type='button'
                    className={css({ fontSize: '[.9rem]', _disabled: { opacity: 0.5 } })}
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
                    className={cx(
                      primaryActionStyle,
                      css({
                        minWidth: '[5.7rem]',
                        fontSize: '[.93rem]',
                        lineHeight: 'body',
                        backgroundClip: 'border-box',
                        '&:active:not([aria-haspopup])': { translate: 'none' },
                      }),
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
            <div className={css({ minWidth: '0' })}>
              <small
                className={css({
                  display: 'block',
                  color: 'visitorPass.label',
                  fontFamily: 'mono',
                  fontSize: '[.82em]',
                  fontWeight: 'emphasis',
                  letterSpacing: 'normal',
                  lineHeight: '[1.2]',
                })}
              >
                {m.account_pass()}
              </small>
              <strong
                dir='auto'
                className={css({
                  display: 'block',
                  marginTop: '[.13em]',
                  fontSize: '[1.55em]',
                  fontWeight: '[620]',
                  letterSpacing: '[-.055em]',
                  lineHeight: '[1.27]',
                  truncate: true,
                })}
              >
                {name}
              </strong>
            </div>
          </div>

          <div
            data-pass-serial=''
            className={css({
              display: 'flex',
              gap: '[.9em]',
              alignItems: 'center',
              fontFamily: 'mono',
              fontSize: '[.78em]',
              fontWeight: 'emphasis',
              letterSpacing: 'normal',
              lineHeight: '[1.2]',
              whiteSpace: 'nowrap',
            })}
          >
            <span
              className={css({
                width: '[40%]',
                height: '[1.6em]',
                backgroundImage:
                  '[repeating-linear-gradient(90deg, #202020 0 1px, transparent 1px 3px, #202020 3px 5px, transparent 5px 7px, #202020 7px 8px, transparent 8px 9px, #202020 9px 12px, transparent 12px 13px, #202020 13px 14px, transparent 14px 17px)]',
              })}
            />
            HK · 07 · {user?.passNumber ? String(user.passNumber).padStart(6, '0') : '------'}
            <span
              className={css({
                outlineWidth: '1px',
                borderRadius: 'full',
                boxSize: '[2em]',
                marginLeft: 'auto',
                outlineColor: 'visitorPass.reflection',
                backgroundImage:
                  '[repeating-linear-gradient(132deg, transparent 0 1px, #fff7 1px 2px), conic-gradient(#ccfbff, #ecadce, #a598cc, #c6faed, #fbef96, #ccfbff)]',
                boxShadow: '[inset 0 0 0 1px #0002]',
                outlineStyle: 'solid',
              })}
            />
          </div>
        </div>
        <div
          className={css({
            display: 'flex',
            alignItems: 'center',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderColor: 'visitorPass.border',
            borderLeftWidth: '1px',
            borderBottomRightRadius: '[1em]',
            borderTopRightRadius: '[1em]',
            width: '[15%]',
            paddingBlock: '[1em]',
            backgroundImage: '[linear-gradient(130deg, #ff814b, #ff561b 68%, #fa4f0c)]',
            boxShadow: '[inset 1px 0 #ffffff75]',
            borderStyle: 'dashed',
          })}
        >
          <span
            className={css({
              boxSize: '[1.37em]',
              backgroundImage: '[repeating-linear-gradient(115deg, #252525 0 .13em, transparent .13em .31em)]',
            })}
          />
          <span
            className={css({
              fontFamily: 'mono',
              fontSize: '[.82em]',
              fontWeight: '[580]',
              letterSpacing: 'normal',
              lineHeight: '[1.2]',
              writingMode: 'vertical-rl',
            })}
          >
            Nelson Lai
          </span>
          <span
            className={css({
              borderRadius: 'full',
              width: '[1.72em]',
              height: '[.48em]',
              backgroundColor: 'visitorPass.clip',
              boxShadow: '[inset 0 .2em .18em #0008, 0 1px #fff6]',
            })}
          />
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
