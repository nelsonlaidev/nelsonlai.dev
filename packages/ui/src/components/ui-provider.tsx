import { createContext, use } from 'react'

export type UITranslations = {
  notifications?: string
  loading: string
  close: string
  treeView: string
  sidebarTitle: string
  sidebarDescription: string
  toggleSidebar: string
}

const UITranslationsContext = createContext<UITranslations | undefined>(undefined)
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
  translations: UITranslations
}

export function UIProvider(props: UIProviderProps) {
  const { children, translations } = props

  return <UITranslationsContext value={translations}>{children}</UITranslationsContext>
}

export function useUITranslation(key: keyof UITranslations, override?: string, required = true) {
  const translations = use(UITranslationsContext)

  if (override !== undefined || !required) return override
  // Preserve the viewport's original default for apps without this optional label.
  if (key === 'notifications') return translations?.notifications ?? 'Notifications'
  if (translations === undefined) {
    throw new Error(`A default UI label for "${key}" requires <UIProvider>. Provide translations or an explicit label.`)
  }

  return translations[key]
}
