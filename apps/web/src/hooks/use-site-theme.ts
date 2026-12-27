import { applyDetentTheme } from '@nelsonlaidev/ui/components/ui-provider'
import { useHydrated } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'

type Theme = 'system' | 'dark' | 'light'

export function useSiteTheme() {
  const hydrated = useHydrated()

  const [theme, setTheme] = useState<Theme>(() => {
    if (import.meta.env.SSR) return 'light'

    try {
      const value = localStorage.getItem('theme')
      if (value === 'dark' || value === 'system') return value
    } catch {
      // Storage may be unavailable in private browsing.
    }

    return 'light'
  })
  const [night, setNight] = useState(() => !import.meta.env.SSR && document.documentElement.dataset.theme === 'dark')
  const dark = hydrated && night

  const applyTheme = useCallback((choice: Theme) => {
    const next =
      choice === 'dark' || (choice === 'system' && globalThis.matchMedia('(prefers-color-scheme: dark)').matches)
    setTheme(choice)
    setNight(next)

    const root = document.documentElement
    const mode = next ? 'dark' : 'light'
    if (root.dataset.theme === mode) return

    applyDetentTheme(root, mode)
  }, [])

  useEffect(() => {
    const media = globalThis.matchMedia('(prefers-color-scheme: dark)')

    function sync(event: StorageEvent) {
      if (event.key === 'theme' || event.key === null) {
        const value = event.newValue
        applyTheme(value === 'system' || value === 'dark' ? value : 'light')
      }
    }

    const controller = new AbortController()
    const { signal } = controller

    globalThis.addEventListener('storage', sync, { signal })

    if (theme === 'system') {
      media.addEventListener(
        'change',
        () => {
          applyTheme('system')
        },
        { signal },
      )
    }

    return () => {
      controller.abort()
    }
  }, [theme, applyTheme])

  const changeTheme = useCallback(
    (choice: Theme) => {
      applyTheme(choice)

      try {
        localStorage.setItem('theme', choice)
      } catch {
        // Keep the session's theme even if storage is blocked.
      }
    },
    [applyTheme],
  )

  const toggleTheme = useCallback(() => {
    changeTheme(dark ? 'light' : 'dark')
  }, [changeTheme, dark])

  return { dark, theme, changeTheme, toggleTheme }
}
