import type { ThemePreference } from '@nelsonlaidev/ui/components/theme-provider'
import type { SitePanel } from '@/features/account/use-site-panels'

import { useTheme } from '@nelsonlaidev/ui/components/theme-provider'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { CatchBoundary, useSearch } from '@tanstack/react-router'
import { createContext, lazy, Suspense, useEffect, useMemo, useState } from 'react'

import { useSitePanels } from '@/features/account/use-site-panels'
import { SignInDialog } from '@/features/auth/sign-in-dialog'
import { m } from '@/paraglide/messages'

import { Footer } from './footer'
import { Header } from './header'
import { dismissMenu } from './menu-motion'
import { NavigationSpinner } from './navigation-spinner'

const CommandMenu = lazy(async () => {
  const { CommandMenu } = await import('./command-menu')
  return { default: CommandMenu }
})

const SettingsDialog = lazy(async () => {
  const { SettingsDialog } = await import('@/features/account/settings-dialog')
  return { default: SettingsDialog }
})

// Keep each dialog mounted after first use so it can animate out and restore focus.
function useHasOpened(open: boolean) {
  const [opened, setOpened] = useState(open)
  if (open && !opened) setOpened(true)
  return opened
}

export const SiteControlsContext = createContext<{
  dark: boolean
  changeTheme: (theme: ThemePreference) => void
  toggleTheme: () => void
  setPanel: (panel: SitePanel) => void
} | null>(null)
SiteControlsContext.displayName = 'SiteControlsContext'

export function MainLayout(props: { children: React.ReactNode }) {
  const { children } = props
  const { activePanel, setPanel, account, settings } = useSitePanels()
  const { theme, resolvedTheme, setTheme: changeTheme, toggleTheme } = useTheme()
  const dark = resolvedTheme === 'dark'
  const searchAll = useSearch({ strict: false, select: (search) => search.searchAll })
  const showCommands = useHasOpened(activePanel === 'search' || !!searchAll)
  const showSettings = useHasOpened(settings.open)

  const controls = useMemo(
    () => ({ dark, changeTheme, toggleTheme, setPanel }),
    [dark, changeTheme, toggleTheme, setPanel],
  )

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    document.addEventListener(
      'keydown',
      (event) => {
        if (
          event.defaultPrevented ||
          event.shiftKey ||
          event.isComposing ||
          event.altKey ||
          (!event.metaKey && !event.ctrlKey) ||
          event.key.toLowerCase() !== 'k'
        )
          return

        if (
          account ||
          event.repeat ||
          document.querySelector('[data-project-preview], [data-picker], [data-closing], [role=alertdialog]')
        )
          return

        event.preventDefault()
        const search = document.querySelector<HTMLElement>('#command-menu[data-open]')
        if (search) {
          dismissMenu(search, () => {
            setPanel(null)
          })
        } else {
          // Transfer focus from the current dialog in the same keyboard event.
          document
            .querySelector<HTMLButtonElement>(
              ':is([data-passport], [data-instrument-panel], #reader-panel)[data-open] > button[data-slot=dialog-close]',
            )
            ?.click()
          setPanel('search')
        }
      },
      { signal },
    )

    return () => {
      controller.abort()
    }
  }, [account, setPanel])

  return (
    <div id='site-shell' className='isolate flex min-h-svh flex-col bg-background text-foreground'>
      <Header panel={activePanel} setPanel={setPanel} dark={dark} toggleTheme={toggleTheme} />

      <main id='main-content' tabIndex={-1} className='relative isolate mx-auto w-full flex-1 outline-none'>
        <SiteControlsContext value={controls}>{children}</SiteControlsContext>
      </main>

      <Footer />

      <SignInDialog />
      {showCommands && (
        <CatchBoundary
          getResetKey={() => String(activePanel === 'search')}
          errorComponent={() => null}
          onCatch={() => {
            setPanel(null)
            toast.add({ type: 'error', title: m.error_something_went_wrong() })
          }}
        >
          <Suspense fallback={<NavigationSpinner />}>
            <CommandMenu open={activePanel === 'search'} setPanel={setPanel} dark={dark} toggleTheme={toggleTheme} />
          </Suspense>
        </CatchBoundary>
      )}
      {showSettings && (
        <CatchBoundary
          getResetKey={() => String(settings.open)}
          errorComponent={() => null}
          onCatch={() => {
            settings.onClose()
            toast.add({ type: 'error', title: m.error_something_went_wrong() })
          }}
        >
          <Suspense fallback={<NavigationSpinner />}>
            <SettingsDialog {...settings} theme={theme} changeTheme={changeTheme} />
          </Suspense>
        </CatchBoundary>
      )}
    </div>
  )
}
