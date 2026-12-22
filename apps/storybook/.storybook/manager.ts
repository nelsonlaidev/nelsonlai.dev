import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
import { addons } from 'storybook/manager-api'

import { detent, night, resolveTheme, systemTheme } from './theme'

addons.setConfig({
  theme: resolveTheme('system') === 'dark' ? night : detent,
  showPanel: true,
  panelPosition: 'bottom',
  sidebar: { showRoots: true },
})

addons.register('detent/appearance', (api) => {
  function sync() {
    const scheme = resolveTheme(api.getGlobals().scheme)
    const root = document.documentElement
    if (root.dataset.theme === scheme) return

    root.dataset.themeChanging = ''
    root.dataset.theme = scheme
    api.setOptions({ theme: scheme === 'dark' ? night : detent })
    requestAnimationFrame(() => {
      root.getBoundingClientRect()
      delete root.dataset.themeChanging
    })
  }

  api.on(SET_GLOBALS, sync)
  api.on(GLOBALS_UPDATED, sync)
  systemTheme()?.addEventListener('change', sync)
})
