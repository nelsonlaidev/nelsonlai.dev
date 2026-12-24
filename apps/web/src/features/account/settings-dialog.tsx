import type { Session } from '@detent/auth'
import type { useSiteTheme } from '@/hooks/use-site-theme'

import { Button } from '@detent/ui/components/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@detent/ui/components/dialog'
import { ResponsiveSelect } from '@detent/ui/components/select'
import { Spinner } from '@detent/ui/components/spinner'
import { css, cx } from '@detent/ui/css'
import { CatchBoundary } from '@tanstack/react-router'
import {
  BellIcon,
  BookOpenIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LaptopIcon,
  LogInIcon,
  MonitorIcon,
  MoonIcon,
  SlidersHorizontalIcon,
  SunIcon,
  UserIcon,
  XIcon,
} from 'lucide-react'
import { lazy, Suspense, useRef, useState } from 'react'

import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { ReadingPreferences } from '@/features/posts/reading-preferences'
import { changeLocale, LOCALE_LABELS } from '@/lib/locales'
import { m } from '@/paraglide/messages'
import { getLocale, locales } from '@/paraglide/runtime'

const panels = {
  profile: async () => import('./profile'),
  notifications: async () => import('./notification-settings'),
  sessions: async () => import('./active-sessions'),
}

async function preloadPanel(event: React.SyntheticEvent<HTMLButtonElement>) {
  const name = event.currentTarget.dataset.section
  if (name !== 'profile' && name !== 'notifications' && name !== 'sessions') return

  try {
    await panels[name]()
  } catch {
    // Leave the active section usable if a speculative request fails.
  }
}

const Profile = lazy(async () => {
  const profile = await panels.profile()
  return { default: profile.Profile }
})
const NotificationSettings = lazy(async () => {
  const notifications = await panels.notifications()
  return { default: notifications.NotificationSettings }
})
const ActiveSessions = lazy(async () => {
  const sessions = await panels.sessions()
  return { default: sessions.ActiveSessions }
})

function PanelError() {
  // React caches failed lazy imports. A fresh document also picks up a new asset manifest.
  return (
    <div role='alert' className={css({ display: 'grid', gap: '3', justifyItems: 'start' })}>
      {m.error_something_went_wrong()}
      <Button
        onClick={() => {
          globalThis.location.reload()
        }}
      >
        {m.common_retry()}
      </Button>
    </div>
  )
}

const preferences = [
  { name: 'general', label: m.account_general, icon: SlidersHorizontalIcon },
  { name: 'reading', label: m.account_reading, icon: BookOpenIcon },
] as const
const account = [
  { name: 'profile', label: m.account_profile, icon: UserIcon },
  { name: 'notifications', label: m.account_notifications, icon: BellIcon },
  { name: 'sessions', label: m.account_sessions, icon: LaptopIcon },
] as const

export type SettingsSection = (typeof preferences | typeof account)[number]['name']

type SettingsDialogProps = Pick<ReturnType<typeof useSiteTheme>, 'theme' | 'changeTheme'> & {
  open: boolean
  section: SettingsSection | null
  onSectionChange: (section: SettingsSection | null) => void
  onClose: () => void
  focusLanguageRef: React.RefObject<boolean>
  user?: Session['user']
  draft?: string
  onDraftChange: (draft?: { userId: string; value: string }) => void
}

export function SettingsDialog(props: SettingsDialogProps) {
  const { open, section, theme, changeTheme, focusLanguageRef, user, draft, onDraftChange, onSectionChange, onClose } =
    props
  const locale = getLocale()
  const [nameSaved, setNameSaved] = useState(false)
  const backRef = useRef<HTMLButtonElement>(null)
  const navigationRef = useRef<HTMLElement>(null)
  const current = !user && section !== 'reading' ? 'general' : (section ?? 'general')
  const groups = [
    { title: m.account_preferences(), items: preferences },
    {
      title: m.account_account(),
      items: user ? account : [{ name: 'login' as const, label: m.common_sign_in, icon: LogInIcon }],
    },
  ] as const
  const title = groups
    .flatMap((group) => [...group.items])
    .find((item) => item.name === current)
    ?.label()
  const local = current === 'general' || current === 'reading'
  const profileStatus = nameSaved ? m.design_saved() : m.account_unsaved()
  const row = css({
    display: 'flex',
    position: 'relative',
    gap: '3',
    alignItems: 'center',
    borderRadius: '[.56rem]',
    minWidth: '0',
    width: 'full',
    paddingInline: '3',
    paddingBlock: '3',
    color: 'copy',
    fontSize: '[.96rem]',
    fontWeight: '[490]',
    textAlign: 'left',
    overflowWrap: 'anywhere',
    _hover: { color: 'foreground', backgroundColor: 'muted' },
    _mobile: { minHeight: '[3.25rem]', fontSize: 'md', lineHeight: 'body' },
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose()
      }}
      onOpenChangeComplete={(value) => {
        if (!value) setNameSaved(false)
      }}
    >
      <DialogContent
        variant='panel'
        id='preferences'
        showCloseButton={false}
        initialFocus={() => {
          if (focusLanguageRef.current) {
            focusLanguageRef.current = false
            return document.querySelector<HTMLElement>('#preferences [data-slot="select-trigger"], #preferences select')
          }
          if (backRef.current?.offsetWidth) return backRef.current
          return (
            navigationRef.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]') ??
            navigationRef.current?.querySelector('button') ??
            null
          )
        }}
        className={css({
          display: 'flex',
          inset: '0',
          translate: 'none',
          gap: '0',
          flexDirection: 'column',
          borderRadius: '[1.25rem]',
          borderWidth: '1px',
          maxWidth: '[none]',
          width: '[min(94vw, 51rem)]',
          height: '[min(38rem, 92dvh)]',
          maxHeight: '[none]',
          margin: 'auto',
          padding: '0',
          backgroundColor: 'background',
          overflow: 'hidden',
          _mobile: {
            top: 'auto',
            borderBottomWidth: '0px',
            borderBottomLeftRadius: 'none',
            borderBottomRightRadius: 'none',
            width: 'full',
            height: '[94dvh]',
            paddingBottom: '[env(safe-area-inset-bottom)]',
          },
        })}
      >
        <div
          className={css({
            display: 'flex',
            gap: '2',
            alignItems: 'center',
            flexShrink: '0',
            borderBottomWidth: '1px',
            paddingBlock: '3',
            paddingLeft: '6',
            paddingRight: '4',
            _mobile: { paddingInline: '3', paddingBlock: '2' },
          })}
        >
          {section && (
            <button
              ref={backRef}
              type='button'
              aria-label={m.common_back()}
              className={css({
                display: 'grid',
                borderRadius: 'lg',
                boxSize: '11',
                placeItems: 'center',
                _hover: { backgroundColor: 'muted' },
                _desktop: { display: 'none' },
              })}
              onClick={() => {
                onSectionChange(null)
                requestAnimationFrame(() =>
                  navigationRef.current?.querySelector<HTMLButtonElement>(`[data-section="${section}"]`)?.focus(),
                )
              }}
            >
              <ChevronLeftIcon aria-hidden='true' className={css({ boxSize: '5' })} />
            </button>
          )}
          <DialogTitle
            className={css({
              marginRight: 'auto',
              fontSize: '[1.36rem]',
              fontWeight: 'heading',
              letterSpacing: 'heading',
              lineHeight: 'heading',
              _cjk: { letterSpacing: 'normal' },
              _mobile: { fontSize: 'xl', lineHeight: 'xl' },
            })}
          >
            <span className={section ? css({ _mobile: { display: 'none' } }) : css({ _mobile: { paddingLeft: '2' } })}>
              {m.common_labels_settings()}
            </span>
            {section && (
              <span className={css({ _desktop: { display: 'none' } })}>{title ?? m.common_labels_settings()}</span>
            )}
          </DialogTitle>
          <DialogClose
            aria-label={m.common_labels_close()}
            className={css({
              display: 'grid',
              borderRadius: 'lg',
              boxSize: '11',
              placeItems: 'center',
              _hover: { backgroundColor: 'muted' },
            })}
          >
            <XIcon aria-hidden='true' className={css({ boxSize: '5' })} />
          </DialogClose>
        </div>
        <div
          className={css({
            display: 'grid',
            flex: '1',
            gridTemplateColumns: '27% minmax(0, 1fr)',
            minHeight: '0',
            _mobile: { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
          })}
        >
          <nav
            ref={navigationRef}
            aria-label={m.common_labels_settings()}
            className={css(
              {
                paddingInline: '3.5',
                paddingBlock: '6',
                overscrollBehavior: 'contain',
                overflowY: 'auto',
                '& > :where(:not(:last-child))': { marginBlockEnd: '7' },
                _desktop: { borderRightWidth: '1px', backgroundColor: 'muted/30' },
              },
              section && { _mobile: { display: 'none' } },
            )}
          >
            {groups.map((group) => (
              <div key={group.title} className={css({ display: 'grid', gap: '1' })}>
                <h3
                  className={css({
                    marginBottom: '1',
                    paddingInline: '3',
                    color: 'muted-foreground',
                    fontSize: 'sm',
                    fontWeight: 'medium',
                    lineHeight: 'sm',
                  })}
                >
                  {group.title}
                </h3>
                {group.items.map(({ name, label, icon: Icon }) => (
                  <button
                    key={name}
                    type='button'
                    data-section={name}
                    onFocus={preloadPanel}
                    onPointerEnter={preloadPanel}
                    aria-pressed={name === 'login' ? undefined : current === name}
                    className={cx(
                      row,
                      css({
                        _desktop: {
                          _pressed: {
                            color: 'foreground',
                            backgroundColor: 'muted',
                            _before: {
                              position: 'absolute',
                              left: '0',
                              borderRadius: 'full',
                              width: '0.75',
                              height: '4',
                              backgroundColor: 'signal',
                              content: '""',
                            },
                          },
                          '&[aria-pressed=true] svg': { color: 'signal-ink' },
                        },
                      }),
                    )}
                    onClick={() => {
                      if (name === 'login') {
                        onClose()
                        signInDialogHandle.open(null)
                        return
                      }
                      onSectionChange(name)
                      setNameSaved(false)
                      requestAnimationFrame(() => {
                        if (backRef.current?.offsetWidth) backRef.current.focus()
                      })
                    }}
                  >
                    <Icon className={css({ flexShrink: '0', boxSize: '[1.12rem]' })} aria-hidden='true' />
                    {label()}
                    <ChevronRightIcon
                      className={css({
                        flexShrink: '0',
                        boxSize: '4',
                        marginLeft: 'auto',
                        color: 'muted-foreground',
                        _desktop: { display: 'none' },
                      })}
                      aria-hidden='true'
                    />
                  </button>
                ))}
              </div>
            ))}
          </nav>

          <div
            className={css(
              { display: 'flex', flexDirection: 'column', minWidth: '0', minHeight: '0' },
              !section && { _mobile: { display: 'none' } },
            )}
          >
            <div
              key={current}
              className={css(
                {
                  flex: '1',
                  minHeight: '0',
                  paddingInline: '7',
                  paddingBlock: '6',
                  overscrollBehavior: 'contain',
                  overflowY: 'auto',
                  '& [data-pass-stage]': { marginBottom: '2', marginTop: '-3' },
                  _mobile: { padding: '5' },
                },
                section && {
                  _motionSafe: {
                    _mobile: {
                      transitionDuration: 'control',
                      animation: '[enter var(--control) ease]',
                      '--enter-x': '2rem',
                      '--enter-opacity': '1',
                    },
                  },
                },
              )}
            >
              {current === 'general' && (
                <>
                  <fieldset>
                    <legend
                      className={css({
                        width: 'full',
                        marginBottom: '[.86rem]',
                        fontSize: '[1.14rem]',
                        fontWeight: '[565]',
                        letterSpacing: '[-.032em]',
                      })}
                    >
                      {m.command_mode()}
                    </legend>
                    <div
                      className={css({
                        display: 'grid',
                        gap: '[.9rem]',
                        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                        marginBottom: '5',
                        _mobile: { gap: '[.62rem]' },
                      })}
                    >
                      {(
                        [
                          { value: 'light', label: m.theme_light(), icon: SunIcon },
                          { value: 'dark', label: m.theme_dark(), icon: MoonIcon },
                          { value: 'system', label: m.theme_system(), icon: MonitorIcon },
                        ] as const
                      ).map(({ value, label, icon: Icon }) => (
                        <button
                          type='button'
                          key={value}
                          aria-pressed={theme === value}
                          onClick={() => {
                            changeTheme(value)
                          }}
                          className={cx(
                            'group',
                            css({
                              minWidth: '0',
                              fontSize: '[.9rem]',
                              fontWeight: '[480]',
                              overflowWrap: 'anywhere',
                              _mobile: { fontSize: '[.82rem]' },
                            }),
                          )}
                        >
                          <span
                            data-theme-preview=''
                            className={cx(
                              css({
                                display: 'block',
                                position: 'relative',
                                borderColor: 'overlay.shadow',
                                borderRadius: 'control',
                                borderWidth: '1px',
                                height: '[5.1rem]',
                                marginInline: '0.75',
                                marginBottom: '[.66rem]',
                                marginTop: '0.75',
                                overflow: 'hidden',
                                _mobile: { height: '[4.3rem]' },
                                ':where(.group)[aria-pressed=true] &': {
                                  outlineOffset: '[2px]',
                                  outlineWidth: '2px',
                                  outlineColor: '[var(--focus, var(--orange))]',
                                  outlineStyle: 'solid',
                                },
                                _before: {
                                  inset: '[16% -5% -5% 11%]',
                                  position: 'absolute',
                                  borderRadius: '[7px 0 0]',
                                  background: 'var(--paper)',
                                  boxShadow: '[0 1px 6px #0002]',
                                  content: '""',
                                },
                                '& > *': { position: 'absolute', left: '[26%]', borderRadius: 'xs' },
                              }),
                              value === 'light' &&
                                css({
                                  backgroundColor: 'themePreview.light',
                                  '--letter': '#181819',
                                  '--paper': 'white',
                                  '--rule': '#dfdfe1',
                                }),
                              value === 'dark' &&
                                css({
                                  backgroundColor: 'themePreview.dark',
                                  '--letter': '#efefef',
                                  '--paper': '#111113',
                                  '--rule': '#373739',
                                }),
                              value === 'system' &&
                                css(
                                  {
                                    backgroundImage: '[linear-gradient(90deg, #e7e7e9 50%, #27272b 50%)]',
                                    backgroundOrigin: 'border-box',
                                  },
                                  { '--paper': 'linear-gradient(90deg, white 41.5%, #111113 41.5%)' },
                                  { '--rule': 'linear-gradient(90deg, #ddd 37.5%, #38383a 37.5%)' },
                                  { '--letter': 'linear-gradient(90deg, #222 63.15%, #fff 63.15%)' },
                                ),
                            )}
                          >
                            <i
                              className={css({
                                top: '[33%]',
                                width: '[38%]',
                                height: '[11%]',
                                background: 'var(--letter)',
                              })}
                            />
                            <b
                              className={css({
                                top: '[55%]',
                                width: '[64%]',
                                height: '[5%]',
                                background: 'var(--rule)',
                              })}
                            />
                            <em
                              className={css({
                                top: '[74%]',
                                width: '[25%]',
                                height: '[12%]',
                                backgroundColor: 'var(--orange)',
                              })}
                            />
                          </span>
                          <Icon
                            className={css({
                              display: 'inline',
                              boxSize: '4',
                              marginRight: '[.4rem]',
                              _mobile: { display: 'none' },
                            })}
                          />
                          {label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div
                    className={css({
                      display: 'flex',
                      gap: '[.8rem]',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTopWidth: '1px',
                      minHeight: '[4.14rem]',
                      fontSize: '[.96rem]',
                      fontWeight: '[490]',
                    })}
                  >
                    <span className={css({ minWidth: '0' })}>{m.nav_change_language()}</span>
                    <ResponsiveSelect
                      aria-label={m.nav_change_language()}
                      containerClassName={css({
                        borderColor: 'var(--edge)',
                        maxWidth: '[55%]',
                        fontSize: '[.95rem]',
                        lineHeight: 'body',
                      })}
                      value={locale}
                      options={locales.map((value) => ({ value, label: LOCALE_LABELS[value], lang: value }))}
                      onValueChange={changeLocale}
                    />
                  </div>
                </>
              )}
              {current === 'reading' && <ReadingPreferences sample={m.account_sample()} />}
              <CatchBoundary getResetKey={() => current} errorComponent={PanelError}>
                <Suspense fallback={<Spinner aria-label={m.common_aria_labels_loading()} />}>
                  {user && current === 'profile' && (
                    <Profile
                      key={user.id}
                      user={user}
                      draft={draft}
                      onStatusChange={(next, value) => {
                        onDraftChange(value === undefined ? undefined : { userId: user.id, value })
                        setNameSaved(next === 'saved')
                      }}
                    />
                  )}
                  {user && current === 'notifications' && <NotificationSettings key={user.id} userId={user.id} />}
                  {user && current === 'sessions' && <ActiveSessions key={user.id} userId={user.id} />}
                </Suspense>
              </CatchBoundary>
            </div>
            {(local || (current === 'profile' && (draft !== undefined || nameSaved))) && (
              <output
                className={css({
                  display: 'flex',
                  gap: '2',
                  alignItems: 'center',
                  borderTopWidth: '1px',
                  paddingInline: '6',
                  paddingBlock: '4',
                  color: 'muted-foreground',
                  fontSize: 'sm',
                  lineHeight: 'sm',
                })}
              >
                {(local || nameSaved) && <CheckIcon aria-hidden='true' className={css({ boxSize: '4' })} />}
                {local ? m.account_local() : profileStatus}
              </output>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
