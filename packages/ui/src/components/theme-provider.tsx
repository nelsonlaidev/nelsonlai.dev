import type { DetentTheme } from './ui-provider'

import { createContext, use, useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'

import { applyDetentTheme } from './ui-provider'

export type ThemePreference = 'system' | DetentTheme

export type ThemeContextValue = {
  theme: ThemePreference
  resolvedTheme: DetentTheme
  setTheme: (theme: ThemePreference) => void
  toggleTheme: () => void
}

export type ThemeScriptOptions = {
  defaultTheme?: ThemePreference
  storageKey?: string
}

export type ThemeProviderProps = ThemeScriptOptions & {
  children: React.ReactNode
}

const DEFAULT_STORAGE_KEY = 'theme'
const DEFAULT_THEME: ThemePreference = 'system'

const ThemeContext = createContext<ThemeContextValue | null>(null)
ThemeContext.displayName = 'ThemeContext'

const unsavedThemes = new Map<string, ThemePreference>()

const subscribeHydration = () => () => {}

function useHydrated() {
  return useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  )
}

function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

function resolveTheme(choice: ThemePreference): DetentTheme {
  if (choice === 'dark') return 'dark'
  if (choice === 'light') return 'light'
  return globalThis.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const isClient = () => 'document' in globalThis

function readStoredTheme(storageKey: string, defaultTheme: ThemePreference): ThemePreference {
  if (!isClient()) return defaultTheme

  const unsaved = unsavedThemes.get(storageKey)
  if (unsaved) return unsaved

  try {
    const value = localStorage.getItem(storageKey)
    if (isThemePreference(value)) return value
  } catch {
    // Storage may be unavailable in private browsing.
  }

  return defaultTheme
}

/** Generate a synchronous inline script for `<head>` to apply the initial theme before first paint. */
export function getThemeScript(options?: ThemeScriptOptions) {
  const key = JSON.stringify(options?.storageKey ?? DEFAULT_STORAGE_KEY)
  const fallback = JSON.stringify(options?.defaultTheme ?? DEFAULT_THEME)

  return `try{var t=${fallback};try{var s=localStorage.getItem(${key});if(s==='light'||s==='dark'||s==='system')t=s}catch{}var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch{}`
}

export function ThemeProvider(props: ThemeProviderProps) {
  const { children, defaultTheme = DEFAULT_THEME, storageKey = DEFAULT_STORAGE_KEY } = props
  const hydrated = useHydrated()

  const [theme, setTheme] = useState<ThemePreference>(() => readStoredTheme(storageKey, defaultTheme))
  const [night, setNight] = useState(() => isClient() && resolveTheme(theme) === 'dark')
  const resolvedTheme: DetentTheme = hydrated && night ? 'dark' : 'light'

  const applyTheme = useCallback((choice: ThemePreference) => {
    const mode = resolveTheme(choice)
    setTheme(choice)
    setNight(mode === 'dark')

    const root = document.documentElement
    if (root.dataset.theme === mode) return

    applyDetentTheme(root, mode)
  }, [])

  useEffect(() => {
    const mode = resolveTheme(theme)
    const root = document.documentElement
    if (root.dataset.theme !== mode) {
      applyDetentTheme(root, mode)
    }

    const media = globalThis.matchMedia('(prefers-color-scheme: dark)')

    function sync(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) {
        unsavedThemes.delete(storageKey)
        applyTheme(isThemePreference(event.newValue) ? event.newValue : defaultTheme)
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
  }, [theme, storageKey, defaultTheme, applyTheme])

  const changeTheme = useCallback(
    (choice: ThemePreference) => {
      applyTheme(choice)

      try {
        localStorage.setItem(storageKey, choice)
        unsavedThemes.delete(storageKey)
      } catch {
        unsavedThemes.set(storageKey, choice)
      }
    },
    [applyTheme, storageKey],
  )

  const toggleTheme = useCallback(() => {
    changeTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [changeTheme, resolvedTheme])

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme: changeTheme, toggleTheme }),
    [theme, resolvedTheme, changeTheme, toggleTheme],
  )

  return <ThemeContext value={value}>{children}</ThemeContext>
}

export function useTheme() {
  const context = use(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider.')
  }
  return context
}
