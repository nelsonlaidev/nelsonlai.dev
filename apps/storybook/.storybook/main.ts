import { createRequire } from 'node:module'
import path from 'node:path'

import { defineMain } from '@storybook/react-vite/node'

const resolve = createRequire(import.meta.url).resolve

export default defineMain({
  framework: {
    name: '@storybook/react-vite',
    options: {
      builder: {
        viteConfigPath: '.storybook/vite.config.ts',
      },
    },
  },
  stories: ['../stories/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs'],
  staticDirs: [
    '../stories/public',
    {
      from: path.dirname(resolve('@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')),
      to: '/fonts/geist',
    },
    {
      from: path.dirname(resolve('@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2')),
      to: '/fonts/mono',
    },
  ],
  storySorts: [
    {
      order: [
        'Detent',
        ['Overview', ['Workbench', 'Docs', 'Palette', 'Typography', 'Geometry', '*']],
        'Essentials',
        'Forms',
        'Overlays',
        'Feedback',
        'Data',
        'Navigation',
      ],
      method: 'alphabetical',
      includeNames: true,
    },
  ],
  features: {
    sidebarOnboardingChecklist: false,
    menuOnboardingChecklist: false,
  },
  core: {
    disableTelemetry: true,
  },
})
