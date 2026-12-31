import contentCollections from '@content-collections/vite'
import { resolveCommitSha, webManifestPlugin } from '@nelsonlaidev/seo/vite'
import { detent } from '@nelsonlaidev/ui/vite'
import { sentryTanstackStart } from '@sentry/tanstackstart-react/vite'
import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { varlockVitePlugin } from '@varlock/vite-integration'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

import { SITE } from './src/lib/site.ts'
import { languageIconsPlugin } from './vite-plugins/language-icons.ts'
import { ogArtworkPlugin } from './vite-plugins/og-artwork.ts'
import { ogFontsPlugin } from './vite-plugins/og-fonts.ts'
import { paraglidePlugin } from './vite-plugins/paraglide.ts'
import { emailFontPath, publicAssetsPlugin } from './vite-plugins/public-assets.ts'
import { videoDurationsPlugin } from './vite-plugins/video-durations.ts'

const commitSha = resolveCommitSha(import.meta.dirname)

const config = defineConfig({
  root: import.meta.dirname,
  define: {
    __OG_VERSION__: JSON.stringify(commitSha?.slice(0, 12)),
    __SENTRY_RELEASE__: JSON.stringify(commitSha ?? ''),
  },
  environments: {
    client: { build: { sourcemap: 'hidden', license: { fileName: 'third-party-licenses.txt' } } },
  },
  build: {
    // The content security policy blocks data URLs for fonts and images.
    assetsInlineLimit(filePath) {
      return /\.(?:woff2?|ttf|otf|eot|webp)$/.test(filePath) ? false : undefined
    },
  },
  resolve: { tsconfigPaths: true },
  plugins: [
    webManifestPlugin({ name: SITE.name, themeColor: SITE.themeColor.light, sharedIcons: true }),
    publicAssetsPlugin(),
    languageIconsPlugin(),
    ogArtworkPlugin,
    ogFontsPlugin(),
    videoDurationsPlugin(),
    varlockVitePlugin(),
    contentCollections(),
    paraglidePlugin,
    devtools(),
    nitro({
      compressPublicAssets: { brotli: true, gzip: true },
      exportConditions: ['!unwasm'],
      routeRules: {
        // Email clients load this public font from a different origin.
        [emailFontPath]: {
          headers: { 'Access-Control-Allow-Origin': '*' },
        },
        '/**': {
          headers: {
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
          },
        },
      },
      traceDeps: ['@takumi-rs/core*'],
    }),
    detent({ sources: ['src', '../../packages/devices/src'] }),
    tailwindcss(),
    tanstackStart(),
    viteReact({ compiler: true }),
    sentryTanstackStart({
      autoInstrumentMiddleware: false,
      buildTimeInstrumentation: false,
      telemetry: false,
      release: { name: commitSha, create: false, finalize: false },
      // Keep maps for the deployment step; uploads must not run inside the Turbo cache.
      sourcemaps: { upload: false, delete: false },
    }),
  ],
})

export default config
