import type { SitePanel } from '@/features/account/use-site-panels'

import { css } from '@detent/ui/css'
import { createContext, useEffect, useMemo } from 'react'

import { SettingsDialog } from '@/features/account/settings-dialog'
import { useSitePanels } from '@/features/account/use-site-panels'
import { SignInDialog } from '@/features/auth/sign-in-dialog'
import { useSiteTheme } from '@/hooks/use-site-theme'

import { CommandMenu } from './command-menu'
import { Footer } from './footer'
import { Header } from './header'
import { dismissMenu } from './menu-motion'

export const SiteControlsContext = createContext<{
  dark: boolean
  changeTheme: ReturnType<typeof useSiteTheme>['changeTheme']
  toggleTheme: () => void
  setPanel: (panel: SitePanel) => void
} | null>(null)
SiteControlsContext.displayName = 'SiteControlsContext'

export function MainLayout(props: { children: React.ReactNode }) {
  const { children } = props
  const { activePanel, setPanel, account, settings } = useSitePanels()
  const { dark, theme, changeTheme, toggleTheme } = useSiteTheme()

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
        if (event.isComposing || event.altKey || (!event.metaKey && !event.ctrlKey) || event.key.toLowerCase() !== 'k')
          return

        event.preventDefault()
        if (
          account ||
          event.repeat ||
          document.querySelector('[data-project-preview], [data-picker], [data-closing], [role=alertdialog]')
        )
          return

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
    <div
      id='site-shell'
      className={css({
        display: 'flex',
        flexDirection: 'column',
        minHeight: '[100svh]',
        color: 'foreground',
        backgroundColor: 'background',
        isolation: 'isolate',
      })}
    >
      <Header panel={activePanel} setPanel={setPanel} dark={dark} toggleTheme={toggleTheme} />

      <main
        id='main-content'
        tabIndex={-1}
        className={css({
          position: 'relative',
          flex: '1',
          width: 'full',
          marginInline: 'auto',
          isolation: 'isolate',
          outlineStyle: 'none',
        })}
      >
        <SiteControlsContext value={controls}>{children}</SiteControlsContext>
      </main>

      <Footer />

      <SignInDialog />
      <CommandMenu open={activePanel === 'search'} setPanel={setPanel} dark={dark} toggleTheme={toggleTheme} />

      <SettingsDialog {...settings} theme={theme} changeTheme={changeTheme} />
    </div>
  )
}
