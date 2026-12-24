import type { SitePanel } from '@/features/account/use-site-panels'

import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@detent/ui/components/dialog'
import { NativeSelect } from '@detent/ui/components/native-select'
import { Tooltip, TooltipContent, TooltipTrigger } from '@detent/ui/components/tooltip'
import { css, cx } from '@detent/ui/css'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useHydrated, useRouter, useRouterState } from '@tanstack/react-router'
import { ChevronDownIcon, GlobeIcon, SearchIcon, SettingsIcon, XIcon } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { UserMenu } from '@/features/auth/user-menu'
import { postIndexOptions } from '@/features/posts/post-index'
import { ProgressBar } from '@/features/posts/progress-bar'
import { projectIndexOptions } from '@/features/projects/project-index'
import { changeLocale, LOCALE_LABELS, SHORT_LOCALE_LABELS } from '@/lib/locales'
import { HEADER_LINKS } from '@/lib/navigation'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale, locales, localizeHref } from '@/paraglide/runtime'
import { SkipNav } from '@/routes/_main/-components/skip-nav'

import { dismissMenu, menuOverlayClassName, menuPanelClassName } from './menu-motion'
import { NavigationArt } from './navigation-art'
import { SiteLogo } from './site-logo'

const iconButton = css({
  display: 'flex',
  alignItems: 'center',
  flexShrink: '0',
  justifyContent: 'center',
  boxSize: '10',
  _lowSpecificity: { borderRadius: 'lg' },
  _hover: { backgroundColor: 'muted' },
  _motionSafe: {
    transitionDuration: 'normal',
    transitionProperty: 'transform, translate, scale, rotate',
    transitionTimingFunction: 'default',
    _active: { transform: 'translateY(1px)' },
  },
  '& > svg': {
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    strokeWidth: '1.7',
    boxSize: '[1.2rem]',
    fill: 'none',
    stroke: 'currentColor',
  },
})

type HeaderProps = {
  panel: SitePanel
  setPanel: (panel: SitePanel) => void
  dark: boolean
  toggleTheme: () => void
}

export function Header(props: HeaderProps) {
  const { panel, setPanel, dark, toggleTheme } = props
  const router = useRouter()
  const queryClient = useQueryClient()
  const panelRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ id: number; y: number } | null>(null)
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

  useEffect(() => {
    if (panel !== 'mobile') return

    const desktop = globalThis.matchMedia('(width > 800px)')

    function closeDrawer() {
      if (desktop.matches) setPanel(null)
    }

    desktop.addEventListener('change', closeDrawer)

    return () => {
      desktop.removeEventListener('change', closeDrawer)
    }
  }, [panel, setPanel])

  function prefetchSearch() {
    void Promise.allSettled([
      queryClient.query(postIndexOptions(locale)),
      queryClient.query(projectIndexOptions(locale)),
    ])
  }

  function finishSwipe(event: React.PointerEvent) {
    const start = dragRef.current
    if (!start || start.id !== event.pointerId) return

    dragRef.current = null
    panelRef.current?.removeAttribute('data-dragging')
    if (event.type === 'pointerup' && event.clientY - start.y > 65) {
      dismissMenu(panelRef.current, () => {
        setPanel(null)
      })
    } else {
      panelRef.current?.style.removeProperty('translate')
    }
  }

  const themeButton = (
    <Tooltip>
      <TooltipTrigger
        type='button'
        className={cx(iconButton, css({ _mobile: { display: 'none' } }))}
        aria-label={m.nav_theme()}
        aria-pressed={dark}
        onClick={toggleTheme}
      >
        <svg viewBox='0 0 24 24' aria-hidden='true'>
          <g className={css({ _dark: { display: 'none' } })}>
            <circle cx='12' cy='12' r='4.4' />
            <path d='M12 1v2.3M12 20.7V23M1 12h2.3M20.7 12H23M4.2 4.2l1.65 1.65m12.3 12.3 1.65 1.65m0-15.6-1.65 1.65m-12.3 12.3L4.2 19.8' />
          </g>
          <path
            className={css({ display: 'none', _dark: { display: 'block' } })}
            d='M20.8 14.1A9.3 9.3 0 0 1 9.9 3.2a9.25 9.25 0 1 0 10.9 10.9Z'
          />
        </svg>
      </TooltipTrigger>
      <TooltipContent side='bottom'>{m.nav_theme()}</TooltipContent>
    </Tooltip>
  )

  return (
    <>
      <SkipNav />
      <header
        className={css({
          zIndex: '[30]',
          position: 'sticky',
          top: '0',
          flexShrink: '0',
          borderBottomWidth: '1px',
          height: 'var(--bar)',
          backgroundColor: 'background/92',
          backdropFilter: '[blur(18px)]',
          _motionSafe: { viewTransitionName: 'masthead' },
        })}
      >
        <div
          className={css({
            display: 'flex',
            gap: '[clamp(2rem, 4.5vw, 4.8rem)]',
            alignItems: 'center',
            width: '[min(84%, 1180px)]',
            height: 'full',
            marginInline: 'auto',
            fontSize: '[.94rem]',
            fontWeight: 'emphasis',
            letterSpacing: '[-.022em]',
            whiteSpace: 'nowrap',
            _cjk: { letterSpacing: 'normal' },
            '@media (width < 1250px)': { gap: '[clamp(.9rem, 7vw - 43px, 2.5rem)]' },
            '@media (width < 1101px)': { width: '[89%]' },
            '@media (width < 971px)': { gap: '[1.1rem]', width: '[94%]', fontSize: '[.875rem]' },
            _desktop: {
              '@media (width < 1361px)': {
                '&:is(:lang(es), :lang(pt))': { gap: '[clamp(.7rem, 2.4vw - 9px, 1.35rem)]' },
              },
            },
            '@media (width < 871px)': { gap: '[.8rem]' },
            _mobile: { gap: '0', width: '[91%]' },
            '@media (width < 561px)': { width: '[89.5%]' },
          })}
        >
          <Link
            to='/'
            className={css({ display: 'block', flexShrink: '0', paddingBlock: '2' })}
            aria-label={SITE.author}
          >
            <SiteLogo />
          </Link>

          <nav
            className={css({
              display: 'flex',
              gap: '[clamp(1.1rem, 2.12vw, 2.1rem)]',
              alignItems: 'center',
              color: 'copy',
              '@media (width < 1250px)': { gap: '[clamp(.74rem, 3vw - 12px, 1.55rem)]' },
              '@media (width < 871px)': { gap: '[.68rem]' },
              _desktop: {
                '@media (width < 851px)': {
                  '&:lang(es)': { fontSize: '[.84rem]', letterSpacing: '[-.022em]' },
                },
                '@media (width < 1361px)': {
                  '&:is(:lang(es), :lang(pt))': { gap: '[clamp(.55rem, 2.75vw - 14px, 1.25rem)]' },
                },
              },
              _mobile: { display: 'none' },
            })}
            aria-label={m.nav_primary()}
          >
            {HEADER_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: true }}
                aria-current={current === link ? 'page' : undefined}
                className={cx(
                  'group',
                  css({
                    position: 'relative',
                    paddingBlock: '3',
                    _hover: { color: 'foreground' },
                    '&[aria-current=page]': { color: 'foreground' },
                  }),
                )}
              >
                {link.label()}
                <span
                  aria-hidden='true'
                  className={css({
                    display: 'none',
                    insetInline: '0',
                    position: 'absolute',
                    bottom: '1.25',
                    borderRadius: 'sm',
                    height: '0.5',
                    backgroundColor: 'var(--orange)',
                    _motionSafe: { viewTransitionName: 'indicator' },
                    _desktop: { ':where(.group)[aria-current=page] &': { display: 'block' } },
                  })}
                />
              </Link>
            ))}
          </nav>

          <div
            className={css({
              display: 'flex',
              gap: '1.25',
              alignItems: 'center',
              marginLeft: 'auto',
              '@media (width < 1101px)': { gap: 'px' },
              _desktop: { '@media (width < 1361px)': { '&:is(:lang(es), :lang(pt))': { gap: 'px' } } },
              '@media (801px <= width < 971px)': { '& > button': { width: '9' } },
            })}
          >
            <Tooltip>
              <TooltipTrigger
                type='button'
                className={cx(
                  iconButton,
                  css({
                    gap: '[.52rem]',
                    _mobile: { boxSize: '11' },
                    '@media (width >= 1250px)': { width: 'auto', marginRight: '[.32rem]', paddingInline: '[.6rem]' },
                  }),
                )}
                aria-haspopup='dialog'
                aria-keyshortcuts='Meta+k Control+k'
                onPointerEnter={prefetchSearch}
                onFocus={prefetchSearch}
                onClick={() => {
                  setPanel('search')
                }}
              >
                <span className={css({ srOnly: true })}>{m.command_search()}</span>
                <svg viewBox='0 0 24 24' aria-hidden='true'>
                  <circle cx='10.5' cy='10.5' r='7.7' />
                  <path d='m16.5 16.5 5 5' />
                </svg>
                <kbd
                  className={css({
                    display: 'none',
                    borderRadius: '[5px]',
                    borderWidth: '1px',
                    paddingInline: '1.25',
                    color: 'muted-foreground',
                    fontFamily: 'mono',
                    fontSize: '[.79rem]',
                    fontWeight: 'book',
                    lineHeight: '[1.6]',
                    '@media (width >= 1250px)': { display: 'block' },
                  })}
                >
                  {shortcut}
                </kbd>
              </TooltipTrigger>
              <TooltipContent side='bottom'>{`${m.command_search()} (${shortcut})`}</TooltipContent>
            </Tooltip>

            {themeButton}
            <Tooltip>
              <TooltipTrigger
                id='settings-trigger'
                className={cx(iconButton, css({ _mobile: { display: 'none' } }))}
                aria-label={m.common_labels_settings()}
                aria-haspopup='dialog'
                render={<button type='button' disabled={!hydrated} />}
                onClick={() => {
                  setPanel('settings')
                }}
              >
                <SettingsIcon aria-hidden='true' />
              </TooltipTrigger>
              <TooltipContent side='bottom'>{m.common_labels_settings()}</TooltipContent>
            </Tooltip>
            <div className={css({ marginLeft: '[.38rem]', _mobile: { display: 'none' } })}>
              <UserMenu
                onProfile={() => {
                  setPanel('profile')
                }}
              />
            </div>

            <Dialog
              open={panel === 'mobile'}
              onOpenChange={(open) => {
                if (open) setPanel('mobile')
                else if (panel === 'mobile')
                  dismissMenu(panelRef.current, () => {
                    setPanel(null)
                  })
              }}
            >
              <DialogTrigger
                className={cx(iconButton, css({ boxSize: '11', marginLeft: '0.5', _desktop: { display: 'none' } }))}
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

                className={cx(
                  menuPanelClassName,
                  css({
                    display: 'flex',
                    insetInline: '0',
                    bottom: '0',
                    top: 'auto',
                    translate: 'none',
                    gap: '0',
                    flexDirection: 'column',
                    borderInlineWidth: '1px',
                    borderColor: 'var(--edge)',
                    borderBottomWidth: '0px',
                    borderTopWidth: '1px',
                    borderTopLeftRadius: '3xl',
                    borderTopRightRadius: '3xl',
                    maxWidth: 'full',
                    width: '[min(100%, 36rem)]',
                    maxHeight: '[94dvh]',
                    marginInline: 'auto',
                    paddingInline: '[1.15rem]',
                    paddingBottom: '[max(1.05rem, env(safe-area-inset-bottom))]',
                    paddingTop: '0',
                    fontSize: 'md',
                    lineHeight: 'body',
                    backgroundColor: 'background',
                    overflow: 'auto',
                    overscrollBehavior: 'contain',
                    '@media (height<=680px)': { maxHeight: '[100dvh]' },
                    '@media (width>=560px) and (height<=500px)': { width: '[min(95%, 42rem)]' },
                  }),
                )}
                aria-label={m.nav_toggle()}
              >
                <div
                  className={css({
                    cursor: 'grab',
                    display: 'grid',
                    flexShrink: '0',
                    minHeight: '[2.1rem]',
                    marginInline: '[-1.15rem]',
                    touchAction: 'none',
                    placeItems: 'center',
                    '& > div': {
                      borderRadius: 'sm',
                      width: '[2.6rem]',
                      height: '1.25',
                      backgroundColor: 'var(--edge-hover)',
                    },
                    '@media (height<=680px)': { minHeight: '[1.65rem]' },
                  })}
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
                <div className={css({ display: 'flex', gap: '[.55rem]', alignItems: 'center', flexShrink: '0' })}>
                  <button
                    type='button'
                    className={css({
                      display: 'flex',
                      flex: '1',
                      gap: '[.68rem]',
                      alignItems: 'center',
                      borderColor: 'var(--rim)',
                      borderRadius: 'xl',
                      borderWidth: '1px',
                      minWidth: '0',
                      minHeight: '[2.85rem]',
                      paddingInline: '[.92rem]',
                      color: 'copy',
                      backgroundColor: 'muted',
                      '& > span': { fontSize: '[.98rem]', truncate: true },
                      '& > svg': { flexShrink: '0', boxSize: '[1.2rem]' },
                    })}
                    onClick={() => {
                      dismissMenu(panelRef.current, () => {
                        setPanel('search')
                      })
                    }}
                  >
                    <SearchIcon aria-hidden='true' />
                    <span>{m.command_search()}</span>
                  </button>
                  <DialogClose
                    className={cx(iconButton, css({ borderRadius: 'full', boxSize: '11', backgroundColor: 'muted' }))}
                    aria-label={m.common_labels_close()}
                  >
                    <XIcon aria-hidden='true' />
                  </DialogClose>
                </div>

                <nav
                  className={css({
                    display: 'grid',
                    gap: 'px',
                    flexShrink: '0',
                    gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
                    marginBlock: '4',
                    '@media (height<=680px)': { marginBlock: '[.55rem]' },
                    '@media (width>=560px) and (height<=500px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
                  })}
                  aria-label={m.nav_primary()}
                >
                  {HEADER_LINKS.map((link) => (
                    <a
                      key={link.to}
                      href={localizeHref(link.to)}
                      aria-current={current === link ? 'page' : undefined}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
                          return
                        event.preventDefault()
                        dismissMenu(panelRef.current, () => {
                          setPanel(null)
                          void router.navigate({ to: link.to })
                        })
                      }}
                      className={css({
                        display: 'flex',
                        position: 'relative',
                        gap: '4',
                        alignItems: 'center',
                        borderRadius: '[11px]',
                        minWidth: '0',
                        minHeight: '[clamp(3.1rem, 7.2dvh, 4rem)]',
                        paddingBlock: '0.75',
                        paddingLeft: '[.6rem]',
                        paddingRight: '[.86rem]',
                        _active: { backgroundColor: 'muted' },
                        '&[aria-current=page]': {
                          backgroundColor: 'muted',
                          _before: {
                            position: 'absolute',
                            left: '0',
                            borderRadius: 'sm',
                            width: '0.75',
                            height: '[1.4rem]',
                            backgroundColor: 'var(--orange)',
                            content: '""',
                          },
                        },
                        '&:nth-child(5)': {
                          marginTop: '4',
                          _after: {
                            insetInline: '[.86rem]',
                            position: 'absolute',
                            top: '[-0.55rem]',
                            height: 'px',
                            backgroundColor: 'border',
                            content: '""',
                          },
                        },
                        '@media (height<=680px)': { minHeight: '11', paddingBlock: '0' },
                        '@media (width>=560px) and (height<=500px)': {
                          '&:nth-child(5)': { marginTop: '0', _after: { display: 'none', content: '""' } },
                        },
                      })}
                    >
                      <span
                        className={css({
                          display: 'grid',
                          flexShrink: '0',
                          width: '[3.48rem]',
                          height: '[2.92rem]',
                          placeItems: 'center',
                          '& > span': { width: '[94%]', filter: '[drop-shadow(0 2px 2px #0003)]' },
                          '& > span[data-art=nl05]': { width: '[84%]' },
                          '@media (height<=680px)': { width: '12', height: '[2.625rem]' },
                        })}
                      >
                        <NavigationArt art={link.art} dark={dark} thumbnail />
                      </span>
                      <strong
                        className={css({
                          fontSize: '[1.1rem]',
                          fontWeight: '[535]',
                          letterSpacing: 'tight',
                          overflowWrap: 'anywhere',
                        })}
                      >
                        {link.label()}
                      </strong>
                    </a>
                  ))}
                </nav>

                <div
                  className={css({
                    display: 'flex',
                    gap: '[.42rem]',
                    alignItems: 'center',
                    flexShrink: '0',
                    borderTopWidth: '1px',
                    paddingTop: '[.95rem]',
                    '& > button:not([aria-haspopup])': {
                      borderColor: 'var(--rim)',
                      borderRadius: '[10px]',
                      borderWidth: '1px',
                      boxSize: '11',
                      backgroundColor: 'muted',
                    },
                    '@media (height<=680px)': { paddingTop: '[.6rem]' },
                  })}
                >
                  <label
                    className={css({
                      display: 'flex',
                      position: 'relative',
                      gap: '[.34rem]',
                      alignItems: 'center',
                      borderColor: 'var(--rim)',
                      borderRadius: '[10px]',
                      borderWidth: '1px',
                      maxWidth: '[38%]',
                      minWidth: '0',
                      height: '[2.8rem]',
                      paddingInline: '2',
                      backgroundColor: 'muted',
                      _focusWithin: { outlineWidth: '2px', outlineStyle: 'solid' },
                      '@media (width < 371px)': { flex: '1', '& > svg': { display: 'none' } },
                      '& > svg': { flexShrink: '0', boxSize: '[1.2rem]' },
                      '& > svg:last-of-type': { boxSize: '3.5' },
                    })}
                  >
                    <GlobeIcon aria-hidden='true' />
                    <span
                      className={css({
                        fontSize: '[.938rem]',
                        truncate: true,
                        '@media (width < 371px)': { fontSize: '[.855rem]' },
                      })}
                    >
                      {SHORT_LOCALE_LABELS[locale]}
                    </span>
                    <ChevronDownIcon aria-hidden='true' />
                    <NativeSelect
                      bare
                      className={css({ inset: '0', position: 'absolute', width: 'full', opacity: 0 })}
                      aria-label={m.nav_change_language()}
                      value={locale}
                      onChange={(event) => {
                        changeLocale(event.currentTarget.value)
                      }}
                    >
                      {locales.map((value) => (
                        <option key={value} lang={value} value={value}>
                          {LOCALE_LABELS[value]}
                        </option>
                      ))}
                    </NativeSelect>
                  </label>

                  {themeButton}
                  <button
                    type='button'
                    className={cx(
                      iconButton,
                      css({
                        borderColor: 'var(--rim)',
                        borderRadius: '[10px]',
                        borderWidth: '1px',
                        boxSize: '11',
                        backgroundColor: 'muted',
                      }),
                    )}
                    aria-label={m.common_labels_settings()}
                    aria-haspopup='dialog'
                    onClick={() => {
                      dismissMenu(panelRef.current, () => {
                        setPanel('settings')
                      })
                    }}
                  >
                    <SettingsIcon aria-hidden='true' />
                  </button>

                  <div className={css({ marginLeft: 'auto', '@media (width < 371px)': { maxWidth: '[36%]' } })}>
                    <UserMenu
                      onMobileAccount={(open) => {
                        dismissMenu(panelRef.current, () => {
                          setPanel(null)
                          open()
                        })
                      }}
                      onProfile={() => {
                        dismissMenu(panelRef.current, () => {
                          setPanel('profile')
                        })
                      }}
                    />
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        {reading && <ProgressBar />}
      </header>
    </>
  )
}
