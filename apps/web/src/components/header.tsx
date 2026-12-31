import type { SitePanel } from '@/features/account/use-site-panels'
import type { Locale } from '@/paraglide/runtime'

import { cn } from '@nelsonlaidev/ui/cn'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import { NativeSelect } from '@nelsonlaidev/ui/components/native-select'
import { Tooltip, TooltipContent, TooltipTrigger } from '@nelsonlaidev/ui/components/tooltip'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useHydrated, useRouter, useRouterState } from '@tanstack/react-router'
import { ChevronDownIcon, GlobeIcon, SearchIcon, SettingsIcon, XIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { UserMenu } from '@/features/auth/user-menu'
import { postIndexOptions } from '@/features/posts/post-index'
import { ProgressBar } from '@/features/posts/progress-bar'
import { projectIndexOptions } from '@/features/projects/project-index'
import { changeLocale, LOCALE_OPTIONS, SHORT_LOCALE_LABELS } from '@/lib/locales'
import { HEADER_LINKS } from '@/lib/navigation'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale, localizeHref } from '@/paraglide/runtime'
import { SkipNav } from '@/routes/_main/-components/skip-nav'

import { dismissMenu, menuOverlayClassName, menuPanelClassName } from './menu-motion'
import { NavigationArt } from './navigation-art'
import { SiteLogo } from './site-logo'

type HeaderProps = {
  panel: SitePanel
  setPanel: (panel: SitePanel) => void
  dark: boolean
  toggleTheme: () => void
}

async function prefetchSettings() {
  try {
    await import('@/features/account/settings-dialog')
  } catch {
    // A failed speculative request can be retried when the dialog opens.
  }
}

export function Header(props: HeaderProps) {
  const { panel, setPanel, dark, toggleTheme } = props
  const queryClient = useQueryClient()
  const platform =
    typeof navigator === 'undefined'
      ? ''
      : ((navigator as Navigator & { userAgentData?: { platform: string } }).userAgentData?.platform ??
        navigator.platform)
  const hydrated = useHydrated()
  const shortcut = hydrated && !/Mac|iPhone|iPad/.test(platform) ? 'Ctrl K' : '⌘ K'
  const locale = getLocale()

  // A project preview changes the visible URL while keeping its original page mounted.
  const path = useRouterState({
    select: ({ location }) => location.maskedLocation?.pathname ?? location.pathname,
  })
  const current = HEADER_LINKS.find(({ to }) => path === to || (to !== '/' && path.startsWith(`${to}/`)))
  const reading = useRouterState({
    select: (state) =>
      state.matches.some(
        (match) => match.routeId === '/_main/blog/$slug' && match.status === 'success' && !!match.loaderData?.post,
      ),
  })

  function prefetchSearch() {
    void Promise.allSettled([
      import('./command-menu'),
      queryClient.query(postIndexOptions(locale)),
      queryClient.query(projectIndexOptions(locale)),
    ])
  }

  return (
    <>
      <SkipNav />
      <header className='sticky top-0 z-30 h-(--bar) shrink-0 border-b bg-background/92 backdrop-blur-[18px] motion-safe:[view-transition-name:masthead]'>
        <div
          className={cn(
            'mx-auto flex h-full w-[min(84%,1180px)] items-center gap-[clamp(2rem,4.5vw,4.8rem)] text-compact',
            'font-emphasis tracking-[-.022em] whitespace-nowrap cjk:tracking-normal',
            'max-[1250px]:gap-[clamp(.9rem,7vw-43px,2.5rem)]',
            'max-[1101px]:w-[89%] max-[971px]:w-[94%] max-[971px]:gap-[1.1rem] max-[971px]:text-sm/[inherit]',
            'min-[801px]:max-[1361px]:in-[:is(:lang(es),:lang(pt))]:gap-[clamp(.7rem,2.4vw-9px,1.35rem)]',
            'max-[871px]:gap-[.8rem] max-[801px]:w-[91%] max-[801px]:gap-0',
            'max-[561px]:w-[89.5%]',
          )}
        >
          <Link to='/' className='block shrink-0 py-2' aria-label={SITE.author}>
            <SiteLogo />
          </Link>

          <nav
            className={cn(
              'flex items-center gap-[clamp(1.1rem,2.12vw,2.1rem)] text-copy',
              'max-[1250px]:gap-[clamp(.74rem,3vw-12px,1.55rem)]',
              'max-[871px]:gap-[.68rem] min-[801px]:max-[851px]:in-[:lang(es)]:text-[.84rem] min-[801px]:max-[851px]:in-[:lang(es)]:tracking-[-.022em]',
              'min-[801px]:max-[1361px]:in-[:is(:lang(es),:lang(pt))]:gap-[clamp(.55rem,2.75vw-14px,1.25rem)]',
              'max-[801px]:hidden',
            )}
            aria-label={m.nav_primary()}
          >
            {HEADER_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: true }}
                aria-current={current === link ? 'page' : undefined}
                className='group relative py-3 hover:text-foreground aria-[current=page]:text-foreground'
              >
                {link.label()}
                <span
                  aria-hidden='true'
                  className='absolute inset-x-0 bottom-1.25 hidden h-0.5 rounded-sm bg-orange motion-safe:[view-transition-name:indicator] min-[801px]:group-aria-[current=page]:block'
                />
              </Link>
            ))}
          </nav>

          <div
            className={cn(
              'ml-auto flex items-center gap-1.25 max-[1101px]:gap-px',
              'min-[801px]:max-[1361px]:in-[:is(:lang(es),:lang(pt))]:gap-px max-[971px]:[&>button]:w-9',
            )}
          >
            <Tooltip>
              <TooltipTrigger
                type='button'
                className='flex size-10 shrink-0 items-center justify-center gap-[.52rem] rounded-lg hover:bg-muted motion-safe:transition-transform motion-safe:active:transform-[translateY(1px)] max-[801px]:size-11! min-[1250px]:mr-[.32rem] min-[1250px]:w-auto min-[1250px]:px-[.6rem] [&>svg]:size-[1.2rem] [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-[1.7] [&>svg]:[stroke-linecap:round] [&>svg]:[stroke-linejoin:round]'
                aria-haspopup='dialog'
                aria-keyshortcuts='Meta+k Control+k'
                onPointerEnter={prefetchSearch}
                onFocus={prefetchSearch}
                onClick={() => {
                  setPanel('search')
                }}
              >
                <span className='sr-only'>{m.command_search()}</span>
                <svg viewBox='0 0 24 24' aria-hidden='true'>
                  <circle cx='10.5' cy='10.5' r='7.7' />
                  <path d='m16.5 16.5 5 5' />
                </svg>
                <kbd className='hidden rounded-[5px] border px-1.25 font-mono text-[.79rem]/[1.6] font-book text-muted-foreground min-[1250px]:block'>
                  {shortcut}
                </kbd>
              </TooltipTrigger>
              <TooltipContent side='bottom'>{`${m.command_search()} (${shortcut})`}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                type='button'
                className='flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-muted motion-safe:transition-transform motion-safe:active:transform-[translateY(1px)] max-[801px]:hidden [&>svg]:size-[1.2rem] [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-[1.7] [&>svg]:[stroke-linecap:round] [&>svg]:[stroke-linejoin:round]'
                aria-label={m.nav_theme()}
                aria-pressed={dark}
                onClick={toggleTheme}
              >
                <svg viewBox='0 0 24 24' aria-hidden='true'>
                  <g className='dark:hidden'>
                    <circle cx='12' cy='12' r='4.4' />
                    <path d='M12 1v2.3M12 20.7V23M1 12h2.3M20.7 12H23M4.2 4.2l1.65 1.65m12.3 12.3 1.65 1.65m0-15.6-1.65 1.65m-12.3 12.3L4.2 19.8' />
                  </g>
                  <path className='hidden dark:block' d='M20.8 14.1A9.3 9.3 0 0 1 9.9 3.2a9.25 9.25 0 1 0 10.9 10.9Z' />
                </svg>
              </TooltipTrigger>
              <TooltipContent side='bottom'>{m.nav_theme()}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                id='settings-trigger'
                className='flex size-10 shrink-0 items-center justify-center rounded-lg hover:bg-muted motion-safe:transition-transform motion-safe:active:transform-[translateY(1px)] max-[801px]:hidden [&>svg]:size-[1.2rem] [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-[1.7] [&>svg]:[stroke-linecap:round] [&>svg]:[stroke-linejoin:round]'
                aria-label={m.common_labels_settings()}
                aria-haspopup='dialog'
                render={<button type='button' disabled={!hydrated} />}
                onPointerEnter={prefetchSettings}
                onFocus={prefetchSettings}
                onClick={() => {
                  setPanel('settings')
                }}
              >
                <SettingsIcon aria-hidden='true' />
              </TooltipTrigger>
              <TooltipContent side='bottom'>{m.common_labels_settings()}</TooltipContent>
            </Tooltip>
            <div className='ml-[.38rem] max-[801px]:hidden'>
              <UserMenu
                onProfile={() => {
                  setPanel('profile')
                }}
              />
            </div>

            <MobileNavigation
              open={panel === 'mobile'}
              setPanel={setPanel}
              current={current}
              locale={locale}
              dark={dark}
              hydrated={hydrated}
            />
          </div>
        </div>
        {reading && <ProgressBar />}
      </header>
    </>
  )
}

type MobileNavigationProps = Pick<HeaderProps, 'setPanel' | 'dark'> & {
  open: boolean
  current: (typeof HEADER_LINKS)[number] | undefined
  locale: Locale
  hydrated: boolean
}

function MobileNavigation(props: MobileNavigationProps) {
  const { open, setPanel, current, locale, dark, hydrated } = props
  const router = useRouter()
  const panelRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ id: number; y: number } | null>(null)

  useEffect(() => {
    if (!open) return

    const desktop = globalThis.matchMedia('(width >= 801px)')

    function closeOnDesktop() {
      if (desktop.matches) setPanel(null)
    }

    desktop.addEventListener('change', closeOnDesktop)

    return () => {
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [open, setPanel])

  // Finish the drawer animation before another panel or route takes focus.
  function closeMenu(nextPanel: SitePanel = null, afterClose?: () => void) {
    dismissMenu(panelRef.current, () => {
      setPanel(nextPanel)
      afterClose?.()
    })
  }

  function finishSwipe(event: React.PointerEvent) {
    const start = dragRef.current
    if (!start || start.id !== event.pointerId) return

    dragRef.current = null
    panelRef.current?.removeAttribute('data-dragging')
    if (event.type === 'pointerup' && event.clientY - start.y > 65) {
      closeMenu()
    } else {
      panelRef.current?.style.removeProperty('translate')
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) setPanel('mobile')
        else if (open) closeMenu()
      }}
    >
      <DialogTrigger
        className='ml-0.5 flex size-11! shrink-0 items-center justify-center rounded-lg hover:bg-muted motion-safe:transition-transform motion-safe:active:transform-[translateY(1px)] min-[801px]:hidden [&>svg]:size-[1.2rem] [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-[1.7] [&>svg]:[stroke-linecap:round] [&>svg]:[stroke-linejoin:round]'
        aria-label={m.nav_toggle()}
        disabled={!hydrated}
      >
        <svg viewBox='0 0 24 24' aria-hidden='true'>
          <path d='M3 7h18M3 16h18' />
        </svg>
      </DialogTrigger>
      <DialogContent
        variant='panel'
        id='mobile-navigation'
        ref={panelRef}
        overlayClassName={menuOverlayClassName}
        showCloseButton={false}
        className={cn(
          menuPanelClassName,
          'inset-x-0! top-auto! bottom-0! mx-auto! flex max-h-[94dvh] w-[min(100%,36rem)]! max-w-full! translate-none flex-col gap-0 overflow-auto overscroll-contain rounded-t-3xl! border',
          'border-b-0 border-edge bg-background px-[1.15rem] pt-0 pb-[max(1.05rem,env(safe-area-inset-bottom))]',
          '[@media(height<=680px)]:max-h-dvh! [@media(width>=560px)_and_(height<=500px)]:w-[min(95%,42rem)]!',
        )}
        aria-label={m.nav_toggle()}
      >
        <div
          className={cn(
            'mx-[-1.15rem] grid min-h-[2.1rem] shrink-0 cursor-grab touch-none place-items-center',
            '[&>div]:h-1.25 [&>div]:w-[2.6rem] [&>div]:rounded-sm [&>div]:bg-edge-hover',
            '[@media(height<=680px)]:min-h-[1.65rem]',
          )}
          aria-hidden='true'
          onPointerDown={(event) => {
            const drawer = panelRef.current
            if (
              !event.isPrimary ||
              event.button !== 0 ||
              dragRef.current ||
              !drawer ||
              drawer.hasAttribute('data-closing')
            )
              return

            drawer.dataset.dragging = ''
            event.currentTarget.setPointerCapture(event.pointerId)
            dragRef.current = { id: event.pointerId, y: event.clientY }
          }}
          onPointerMove={(event) => {
            if (dragRef.current?.id !== event.pointerId || !panelRef.current) return
            panelRef.current.style.translate = `0 ${Math.max(0, event.clientY - dragRef.current.y)}px`
          }}
          onPointerUp={finishSwipe}
          onPointerCancel={finishSwipe}
          onLostPointerCapture={finishSwipe}
        >
          <div />
        </div>
        <div className='flex shrink-0 items-center gap-[.55rem]'>
          <button
            type='button'
            className={cn(
              'flex min-h-[2.85rem] min-w-0 flex-1 items-center gap-[.68rem] rounded-xl border border-rim',
              'bg-muted px-[.92rem] text-copy [&>span]:truncate [&>span]:text-[.98rem]',
              '[&>svg]:size-[1.2rem] [&>svg]:shrink-0',
            )}
            onClick={() => {
              closeMenu('search')
            }}
          >
            <SearchIcon aria-hidden='true' />
            <span>{m.command_search()}</span>
          </button>
          <DialogClose
            className='flex size-11 shrink-0 items-center justify-center rounded-full bg-muted hover:bg-muted motion-safe:transition-transform motion-safe:active:transform-[translateY(1px)] [&>svg]:size-[1.2rem] [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-[1.7] [&>svg]:[stroke-linecap:round] [&>svg]:[stroke-linejoin:round]'
            aria-label={m.common_labels_close()}
          >
            <XIcon aria-hidden='true' />
          </DialogClose>
        </div>

        <nav
          className='my-4 grid shrink-0 grid-cols-1 gap-px [@media(height<=680px)]:my-[.55rem] [@media(width>=560px)_and_(height<=500px)]:grid-cols-2'
          aria-label={m.nav_primary()}
        >
          {HEADER_LINKS.map((link) => (
            <a
              key={link.to}
              href={localizeHref(link.to)}
              aria-current={current === link ? 'page' : undefined}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
                event.preventDefault()
                closeMenu(null, () => {
                  void router.navigate({ to: link.to })
                })
              }}
              className={cn(
                'relative flex min-h-[clamp(3.1rem,7.2dvh,4rem)] min-w-0 items-center gap-4 rounded-[11px] py-0.75',
                'pr-[.86rem] pl-[.6rem] active:bg-muted aria-[current=page]:bg-muted',
                'aria-[current=page]:before:absolute aria-[current=page]:before:left-0',
                'aria-[current=page]:before:h-[1.4rem] aria-[current=page]:before:w-0.75',
                'aria-[current=page]:before:rounded-sm aria-[current=page]:before:bg-orange',
                'nth-5:mt-4 nth-5:after:absolute nth-5:after:inset-x-[.86rem] nth-5:after:top-[-0.55rem]',
                'nth-5:after:h-px nth-5:after:bg-border [@media(height<=680px)]:min-h-11 [@media(height<=680px)]:py-0',
                '[@media(width>=560px)_and_(height<=500px)]:nth-5:mt-0',
                '[@media(width>=560px)_and_(height<=500px)]:nth-5:after:hidden',
              )}
            >
              <span
                className={cn(
                  'grid h-[2.92rem] w-[3.48rem] shrink-0 place-items-center',
                  '[&>span]:w-[94%]! [&>span]:drop-shadow-[0_2px_2px_#0003]',
                  '[&>span[data-art=nl05]]:w-[84%]! [@media(height<=680px)]:h-10.5 [@media(height<=680px)]:w-12',
                )}
              >
                <NavigationArt art={link.art} dark={dark} thumbnail />
              </span>
              <strong className='text-[1.1rem] font-[535] tracking-tight wrap-anywhere'>{link.label()}</strong>
            </a>
          ))}
        </nav>

        <div
          className={cn(
            'flex shrink-0 items-center gap-[.42rem] border-t pt-[.95rem]',
            '[@media(height<=680px)]:pt-[.6rem]',
          )}
        >
          <label
            className={cn(
              'relative flex h-[2.8rem] max-w-[38%] min-w-0 items-center gap-[.34rem] rounded-[10px] border',
              'border-rim bg-muted px-2 focus-within:outline-2',
              'max-[371px]:flex-1 [&>svg]:size-[1.2rem] [&>svg]:shrink-0',
              'max-[371px]:[&>svg]:hidden [&>svg:last-of-type]:size-3.5',
            )}
          >
            <GlobeIcon aria-hidden='true' />
            <span className='truncate text-[.938rem] max-[371px]:text-[.855rem]'>{SHORT_LOCALE_LABELS[locale]}</span>
            <ChevronDownIcon aria-hidden='true' />
            <NativeSelect
              bare
              className='absolute inset-0 w-full opacity-0'
              aria-label={m.nav_change_language()}
              value={locale}
              onChange={(event) => {
                changeLocale(event.currentTarget.value)
              }}
            >
              {LOCALE_OPTIONS.map(({ value, label, lang }) => (
                <option key={value} lang={lang} value={value}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </label>

          <button
            type='button'
            className='flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-rim bg-muted hover:bg-muted motion-safe:transition-transform motion-safe:active:transform-[translateY(1px)] [&>svg]:size-[1.2rem] [&>svg]:fill-none [&>svg]:stroke-current [&>svg]:stroke-[1.7] [&>svg]:[stroke-linecap:round] [&>svg]:[stroke-linejoin:round]'
            aria-label={m.common_labels_settings()}
            aria-haspopup='dialog'
            onClick={() => {
              closeMenu('settings')
            }}
          >
            <SettingsIcon aria-hidden='true' />
          </button>

          <div className='ml-auto max-[371px]:max-w-[36%]'>
            <UserMenu
              onMobileSignIn={() => {
                closeMenu(null, () => {
                  signInDialogHandle.open(null)
                })
              }}
              onProfile={() => {
                closeMenu('profile')
              }}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
