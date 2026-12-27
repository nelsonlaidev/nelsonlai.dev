import type { Session } from '@nelsonlaidev/auth'
import type { useSiteTheme } from '@/hooks/use-site-theme'

import { cn } from '@nelsonlaidev/ui/cn'
import { Button } from '@nelsonlaidev/ui/components/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@nelsonlaidev/ui/components/dialog'
import { ResponsiveSelect } from '@nelsonlaidev/ui/components/select'
import { Spinner } from '@nelsonlaidev/ui/components/spinner'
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
    <div role='alert' className='grid justify-items-start gap-3'>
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
  const row =
    'relative flex w-full min-w-0 items-center gap-3 rounded-[.56rem] px-3 py-3 text-left text-[.96rem] font-[490] wrap-anywhere text-copy hover:bg-muted hover:text-foreground max-[801px]:min-h-13 max-[801px]:text-base'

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
        className={cn(
          'inset-0 m-auto flex h-[min(38rem,92dvh)] max-h-none w-[min(94vw,51rem)] max-w-none! translate-none flex-col gap-0 overflow-hidden rounded-dialog border bg-background p-0',
          'max-[801px]:top-auto max-[801px]:h-[94dvh] max-[801px]:w-full max-[801px]:rounded-b-none max-[801px]:border-b-0 max-[801px]:pb-[env(safe-area-inset-bottom)]',
        )}
      >
        <div className='flex shrink-0 items-center gap-2 border-b py-3 pr-4 pl-6 max-[801px]:px-3 max-[801px]:py-2'>
          {section && (
            <button
              ref={backRef}
              type='button'
              aria-label={m.common_back()}
              className='grid size-11 place-items-center rounded-lg hover:bg-muted min-[801px]:hidden'
              onClick={() => {
                onSectionChange(null)
                requestAnimationFrame(() =>
                  navigationRef.current?.querySelector<HTMLButtonElement>(`[data-section="${section}"]`)?.focus(),
                )
              }}
            >
              <ChevronLeftIcon aria-hidden='true' className='size-5' />
            </button>
          )}
          <DialogTitle className='mr-auto text-[1.36rem]/heading font-heading tracking-heading max-[801px]:text-xl cjk:tracking-normal'>
            <span className={section ? 'max-[801px]:hidden' : 'max-[801px]:pl-2'}>{m.common_labels_settings()}</span>
            {section && <span className='min-[801px]:hidden'>{title ?? m.common_labels_settings()}</span>}
          </DialogTitle>
          <DialogClose
            aria-label={m.common_labels_close()}
            className='grid size-11 place-items-center rounded-lg hover:bg-muted'
          >
            <XIcon aria-hidden='true' className='size-5' />
          </DialogClose>
        </div>
        <div className='grid min-h-0 flex-1 grid-cols-[27%_minmax(0,1fr)] max-[801px]:grid-cols-1'>
          <nav
            ref={navigationRef}
            aria-label={m.common_labels_settings()}
            className={cn(
              'space-y-7 overflow-y-auto overscroll-contain px-3.5 py-6 min-[801px]:border-r min-[801px]:bg-muted/30',
              section && 'max-[801px]:hidden',
            )}
          >
            {groups.map((group) => (
              <div key={group.title} className='grid gap-1'>
                <h3 className='mb-1 px-3 text-sm font-medium text-muted-foreground'>{group.title}</h3>
                {group.items.map(({ name, label, icon: Icon }) => (
                  <button
                    key={name}
                    type='button'
                    data-section={name}
                    onFocus={preloadPanel}
                    onPointerEnter={preloadPanel}
                    aria-pressed={name === 'login' ? undefined : current === name}
                    className={cn(
                      row,
                      'min-[801px]:aria-pressed:bg-muted min-[801px]:aria-pressed:text-foreground min-[801px]:aria-pressed:[&_svg]:text-signal-ink',
                      'min-[801px]:aria-pressed:before:absolute min-[801px]:aria-pressed:before:left-0 min-[801px]:aria-pressed:before:h-4 min-[801px]:aria-pressed:before:w-0.75 min-[801px]:aria-pressed:before:rounded-full min-[801px]:aria-pressed:before:bg-signal',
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
                    <Icon className='size-[1.12rem] shrink-0' aria-hidden='true' />
                    {label()}
                    <ChevronRightIcon
                      className='ml-auto size-4 shrink-0 text-muted-foreground min-[801px]:hidden'
                      aria-hidden='true'
                    />
                  </button>
                ))}
              </div>
            ))}
          </nav>

          <div className={cn('flex min-h-0 min-w-0 flex-col', !section && 'max-[801px]:hidden')}>
            <div
              key={current}
              className={cn(
                'min-h-0 flex-1 overflow-y-auto overscroll-contain px-7 py-6 **:data-pass-stage:-mt-3 **:data-pass-stage:mb-2 max-[801px]:p-5',
                section &&
                  'motion-safe:max-[801px]:animate-[enter_var(--control)_ease] motion-safe:max-[801px]:duration-(--control) motion-safe:max-[801px]:[--enter-opacity:1] motion-safe:max-[801px]:[--enter-x:2rem]',
              )}
            >
              {current === 'general' && (
                <>
                  <fieldset>
                    <legend className='mb-[.86rem] w-full text-[1.14rem] font-[565] tracking-[-.032em]'>
                      {m.command_mode()}
                    </legend>
                    <div className='mb-5 grid grid-cols-3 gap-[.9rem] max-[801px]:gap-[.62rem]'>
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
                          className='group min-w-0 text-detail font-[480] wrap-anywhere max-[801px]:text-[.82rem]'
                        >
                          <span
                            data-theme-preview=''
                            className={cn(
                              'relative mx-0.75 mt-0.75 mb-[.66rem] block h-[5.1rem] overflow-hidden rounded-control border border-[#0002] max-[801px]:h-[4.3rem]',
                              'group-aria-pressed:outline-2 group-aria-pressed:outline-offset-2 group-aria-pressed:outline-ring',
                              'before:absolute before:inset-[16%_-5%_-5%_11%] before:rounded-[7px_0_0] before:shadow-[0_1px_6px_#0002] before:[background:var(--paper)]',
                              '*:absolute *:left-[26%] *:rounded-xs',
                              value === 'light' && 'bg-[#e7e7e9] [--letter:#181819] [--paper:white] [--rule:#dfdfe1]',
                              value === 'dark' && 'bg-[#27272b] [--letter:#efefef] [--paper:#111113] [--rule:#373739]',
                              value === 'system' && [
                                'bg-[linear-gradient(90deg,#e7e7e9_50%,#27272b_50%)] bg-origin-border',
                                '[--paper:linear-gradient(90deg,white_41.5%,#111113_41.5%)]',
                                '[--rule:linear-gradient(90deg,#ddd_37.5%,#38383a_37.5%)]',
                                '[--letter:linear-gradient(90deg,#222_63.15%,#fff_63.15%)]',
                              ],
                            )}
                          >
                            <i className='top-[33%] h-[11%] w-[38%] [background:var(--letter)]' />
                            <b className='top-[55%] h-[5%] w-[64%] [background:var(--rule)]' />
                            <em className='top-[74%] h-[12%] w-1/4 bg-orange' />
                          </span>
                          <Icon className='mr-[.4rem] inline size-4 max-[801px]:hidden' />
                          {label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div className='flex min-h-[4.14rem] items-center justify-between gap-[.8rem] border-t text-[.96rem] font-[490]'>
                    <span className='min-w-0'>{m.nav_change_language()}</span>
                    <ResponsiveSelect
                      aria-label={m.nav_change_language()}
                      containerClassName='max-w-[55%] border-edge text-body'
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
              <output className='flex items-center gap-2 border-t px-6 py-4 text-sm text-muted-foreground'>
                {(local || nameSaved) && <CheckIcon aria-hidden='true' className='size-4' />}
                {local ? m.account_local() : profileStatus}
              </output>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
