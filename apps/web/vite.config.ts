import { createHash } from 'node:crypto'
import { globSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

import contentCollections from '@content-collections/vite'
import { devices } from '@nelsonlaidev/brand/devices'
import { sentryTanstackStart } from '@sentry/tanstackstart-react/vite'
import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { varlockVitePlugin } from '@varlock/vite-integration'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

import { languageIconsPlugin } from './vite-plugins/language-icons.ts'
import { ogArtworkPlugin } from './vite-plugins/og-artwork.ts'
import { ogFontsPlugin } from './vite-plugins/og-fonts.ts'
import { paraglidePlugin } from './vite-plugins/paraglide.ts'
import { videoDurationsPlugin } from './vite-plugins/video-durations.ts'

const resolveFromWeb = createRequire(import.meta.url).resolve
const emailFontPath = '/fonts/geist-latin-wght-normal.woff2'
const publicAssets = [
  {
    url: emailFontPath,
    source: resolveFromWeb('@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'),
    type: 'font/woff2',
  },
  { url: '/mark.svg', source: resolveFromWeb('@nelsonlaidev/brand/mark.svg'), type: 'image/svg+xml' },
]
const ogBaseFontFiles = [
  '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
  '@fontsource-variable/geist/files/geist-latin-ext-wght-normal.woff2',
  '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
  '@fontsource-variable/geist-mono/files/geist-mono-latin-ext-wght-normal.woff2',
]

// Keep share URLs stable across unrelated deployments and refresh them when
// published content, artwork, or the rendering templates change.
const shareInputs = globSync(
  [
    'messages/*.json',
    'src/features/og/*',
    'src/features/posts/{cartridge.tsx,posts.server.ts}',
    'src/features/projects/{project-art.tsx,model.json,projects.server.ts}',
    'src/routes/og/*.tsx',
    'src/features/pages/pages.server.ts',
    'content-collections.ts',
    'vite-plugins/og-*.ts',
    'src/lib/{site,og,navigation,devices,pixel-avatar}.ts',
    'public/images/devices/**/*.webp',
    '../../packages/brand/src/**/*.{ts,tsx,json,svg,webp}',
    `public${devices.nl10.src}`,
  ],
  { cwd: import.meta.dirname },
)
  .map((file) => file.split(path.sep).join('/'))
  .toSorted()
const version = createHash('sha256')
for (const file of shareInputs) {
  version.update(file).update(readFileSync(path.resolve(import.meta.dirname, file)))
}
for (const specifier of ogBaseFontFiles) {
  version.update(specifier).update(readFileSync(resolveFromWeb(specifier)))
}

const config = defineConfig({
  root: import.meta.dirname,
  define: {
    __OG_VERSION__: JSON.stringify(version.digest('hex').slice(0, 12)),
    __SENTRY_RELEASE__: JSON.stringify(process.env.SENTRY_RELEASE ?? ''),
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
  ssr: {
    external: ['sharp'],
  },
  plugins: [
    {
      name: 'workspace-public-assets',
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          const url = request.url?.split('?')[0]
          const asset = publicAssets.find((item) => item.url === url)
          if (!asset || (request.method !== 'GET' && request.method !== 'HEAD')) {
            next()
            return
          }

          const data = readFileSync(asset.source)
          response.setHeader('Content-Type', asset.type)
          response.setHeader('Content-Length', data.byteLength)
          if (url === emailFontPath) response.setHeader('Access-Control-Allow-Origin', '*')
          response.end(request.method === 'HEAD' ? undefined : data)
        })
      },
      generateBundle() {
        if (this.environment.name !== 'client') return
        for (const asset of publicAssets) {
          this.emitFile({ type: 'asset', fileName: asset.url.slice(1), source: readFileSync(asset.source) })
        }
      },
    },
    languageIconsPlugin(),
    ogArtworkPlugin,
    ogFontsPlugin(),
    videoDurationsPlugin(),
    varlockVitePlugin(),
    contentCollections(),
    paraglidePlugin,
    devtools(),
    nitro({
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
      traceDeps: ['@takumi-rs/core*', 'sharp*'],
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact({ compiler: true }),
    sentryTanstackStart({
      autoInstrumentMiddleware: false,
      buildTimeInstrumentation: false,
      telemetry: false,
      release: { name: process.env.SENTRY_RELEASE, create: false, finalize: false },
      // Keep maps for the deployment step; uploads must not run inside the Turbo cache.
      sourcemaps: { upload: false, delete: false },
    }),
  ],
})

export default config
