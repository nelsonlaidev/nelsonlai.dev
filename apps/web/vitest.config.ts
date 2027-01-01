import 'varlock/auto-load'

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

import { languageIconsPlugin } from './vite-plugins/language-icons.ts'
import { ogArtworkPlugin } from './vite-plugins/og-artwork.ts'
import { ogFontsPlugin } from './vite-plugins/og-fonts.ts'
import { paraglidePlugin } from './vite-plugins/paraglide.ts'
import { publicAssetsPlugin } from './vite-plugins/public-assets.ts'
import { videoDurationsPlugin } from './vite-plugins/video-durations.ts'

export default defineConfig({
  plugins: [
    publicAssetsPlugin(),
    languageIconsPlugin(),
    ogArtworkPlugin,
    ogFontsPlugin(),
    videoDurationsPlugin(),
    paraglidePlugin,
    react({ compiler: true }),
  ],
  resolve: { tsconfigPaths: true },
  test: {
    // Keep the compiled workspace modules in Vitest's module graph so UI mocks apply.
    server: { deps: { inline: [/\/packages\/ui\/dist\//u] } },
    globals: true,
    environment: 'jsdom',
    include: ['src/tests/unit/**/*.test.{ts,tsx}', 'src/server/**/*.test.ts'],
    setupFiles: ['./src/tests/unit/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/tests/**', 'src/paraglide/**', 'src/routeTree.gen.ts'],
    },
  },
})
