// cspell:ignore autodocs
import '@fontsource-variable/geist/wght.css'
import '@fontsource-variable/geist-mono/wght.css'
import '@fontsource-variable/noto-sans-jp/wght.css'
import '@fontsource-variable/noto-sans-tc/wght.css'
import '@fontsource-variable/noto-sans-sc/wght.css'
import '../stories/preview.css'

import { applyDetentTheme, UIProvider } from '@nelsonlaidev/ui/components/ui-provider'
import addonDocs from '@storybook/addon-docs'
import { Controls, Description, DocsContainer, Primary, Stories, Title } from '@storybook/addon-docs/blocks'
import { definePreview } from '@storybook/react-vite'
import { useCallback, useLayoutEffect, useSyncExternalStore } from 'react'
import { GLOBALS_UPDATED } from 'storybook/internal/core-events'

import { translations } from '../stories/translations'
import { detent, night, resolveTheme, systemTheme } from './theme'

// Storybook renders non-inline Docs examples in separate frames without toolbar globals.
function getParentRoot() {
  try {
    return globalThis.frameElement?.ownerDocument.documentElement
  } catch {
    return null
  }
}

const parentRoot = getParentRoot()

function subscribe(listener: () => void) {
  const observer = new MutationObserver(listener)

  if (parentRoot) observer.observe(parentRoot, { attributes: true, attributeFilter: ['data-docs-canvas'] })
  systemTheme()?.addEventListener('change', listener)

  return () => {
    observer.disconnect()
    systemTheme()?.removeEventListener('change', listener)
  }
}

function useAppearance(choice: unknown) {
  const scheme = useSyncExternalStore(
    subscribe,
    () => resolveTheme(parentRoot?.dataset.docsCanvas ?? choice),
    () => 'light' as const,
  )

  useLayoutEffect(() => {
    applyDetentTheme(document.documentElement, scheme)
  }, [scheme])

  return scheme
}

function Documentation(props: React.ComponentProps<typeof DocsContainer>) {
  const { context } = props
  const { channel } = context
  const subscribeToGlobals = useCallback(
    (listener: () => void) => {
      channel.on(GLOBALS_UPDATED, listener)
      return () => {
        channel.off(GLOBALS_UPDATED, listener)
      }
    },
    [channel],
  )

  const choice = useSyncExternalStore(
    subscribeToGlobals,
    () => (context.getStoryContext(context.storyById()).globals as Record<string, unknown>).scheme,
  )
  const canvas = useSyncExternalStore(
    subscribeToGlobals,
    () => (context.getStoryContext(context.storyById()).globals as Record<string, unknown>).canvas,
  )
  const scheme = useAppearance(choice)

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.docsCanvas = canvas === 'dark' || canvas === 'light' ? canvas : scheme
    return () => {
      delete root.dataset.docsCanvas
    }
  }, [canvas, scheme])

  return <DocsContainer {...props} theme={scheme === 'dark' ? night : detent} />
}

function Surface(props: { choice: unknown; children: React.ReactNode }) {
  useAppearance(props.choice)
  return <UIProvider translations={translations}>{props.children}</UIProvider>
}

export default definePreview({
  addons: [addonDocs()],
  tags: ['autodocs'],
  globalTypes: {
    scheme: {
      description: 'Storybook appearance',
      toolbar: {
        icon: 'contrast',
        dynamicTitle: true,
        items: [
          { value: 'system', title: 'System' },
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
      },
    },
    canvas: {
      description: 'Canvas override',
      toolbar: {
        icon: 'mirror',
        items: [
          { value: 'inherit', title: 'Match Storybook' },
          { value: 'light', title: 'Light canvas' },
          { value: 'dark', title: 'Dark canvas' },
        ],
      },
    },
  },
  initialGlobals: { scheme: 'system', canvas: 'inherit' },
  decorators: [
    (Story, context) => (
      <Surface
        choice={(context.globals.canvas === 'inherit' ? context.globals.scheme : context.globals.canvas) as unknown}
      >
        <Story />
      </Surface>
    ),
  ],
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
    backgrounds: { disable: true },
    docs: {
      container: Documentation,
      story: { inline: false, height: '420px' },
      page: () => (
        <>
          <Title />
          <Description />
          <Primary />
          <Controls />
          <Stories />
        </>
      ),
      source: { type: 'code' },
    },
  },
})
