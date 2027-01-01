import { globSync } from 'node:fs'

import { resolveCommitSha } from '@nelsonlaidev/scripts/build'
import { webManifestPlugin } from '@nelsonlaidev/seo/vite'
import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { varlockVitePlugin } from '@varlock/vite-integration'
import react from '@vitejs/plugin-react'
import { getSlugs } from 'fumadocs-core/source'
import { fumadocsMdx } from 'fumadocs-mdx/vite'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

import { getDocUrls, getExampleName } from './src/lib/navigation.ts'
import { SITE } from './src/lib/site.ts'

const paths = globSync('**/*.mdx', { cwd: 'content' }).map((file) => getDocUrls(getSlugs(file)))

const previews = globSync('**/*.tsx', { cwd: 'src/components/mdx/examples' }).map(
  (file) => `/preview/${getExampleName(file)}`,
)

export default defineConfig({
  define: {
    __OG_VERSION__: JSON.stringify(resolveCommitSha(import.meta.dirname)?.slice(0, 12)),
  },
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    varlockVitePlugin(),
    webManifestPlugin({ name: SITE.name, themeColor: SITE.themeColor.light, backgroundColor: '#ffffff' }),
    fumadocsMdx({
      globalOptions: {
        mdxOptions: {
          remarkNpmOptions: false,
          rehypeCodeOptions: { icon: false, themes: { light: 'github-light-default', dark: 'github-dark-default' } },
        },
      },
    }),
    nitro({
      compressPublicAssets: { brotli: true, gzip: true },
      exportConditions: ['!unwasm'],
      prerender: {
        routes: [
          ...paths.flatMap(({ path, markdownUrl }) => [path, markdownUrl]),
          ...previews,
          '/llms.txt',
          '/llms-full.txt',
          '/robots.txt',
          '/sitemap.xml',
        ],
        crawlLinks: false,
        failOnError: true,
      },
      routeRules: {
        '/llm.txt': { redirect: '/llms.txt' },
        '/robots.txt': {
          headers: { 'Cache-Control': 'public, max-age=3600' },
        },
      },
      traceDeps: ['@takumi-rs/core*'],
    }),
    tailwindcss(),
    tanstackStart(),
    react(),
  ],
})
