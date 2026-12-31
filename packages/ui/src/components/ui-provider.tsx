import { createContext, use, useMemo } from 'react'

export type UITranslations = {
  notifications?: string
  loading: string
  close: string
  treeView: string
  sidebarTitle: string
  sidebarDescription: string
  toggleSidebar: string
}

const defaultTranslations: Required<UITranslations> = {
  notifications: 'Notifications',
  loading: 'Loading',
  close: 'Close',
  treeView: 'Files',
  sidebarTitle: 'Navigation',
  sidebarDescription: 'Browse pages.',
  toggleSidebar: 'Toggle sidebar',
}

const UITranslationsContext = createContext<Partial<UITranslations>>({})
UITranslationsContext.displayName = 'UITranslationsContext'

export type DetentTheme = 'light' | 'dark'

/** Apply to the document root at SSR and on updates so portals inherit the same theme. */
export function detentThemeProps(theme: DetentTheme) {
  return { 'data-theme': theme } as const
}

export function applyDetentTheme(root: HTMLElement, theme: DetentTheme) {
  root.dataset.themeChanging = ''
  root.dataset.theme = theme
  // Resolve the new palette before enabling transitions again.
  root.getBoundingClientRect()
  delete root.dataset.themeChanging
}

// Local previews can display both palettes without changing the document preference.
export function UITheme(props: React.ComponentProps<'div'> & { theme: DetentTheme }) {
  const { theme, ...rest } = props

  return <div {...rest} data-nl='' {...detentThemeProps(theme)} />
}

type UIProviderProps = {
  children: React.ReactNode
  translations: Partial<UITranslations>
}

export function UIProvider(props: UIProviderProps) {
  const { children, translations } = props

  const parent = use(UITranslationsContext)
  const labels = useMemo(() => ({ ...parent, ...translations }), [parent, translations])

  return <UITranslationsContext value={labels}>{children}</UITranslationsContext>
}

export function useUITranslation(key: keyof UITranslations, override?: string, required = true) {
  const translations = use(UITranslationsContext)

  if (override !== undefined || !required) return override
  return translations[key] ?? defaultTranslations[key]
}
