import { iconsDir } from '@nelsonlaidev/scripts/build'
import { webManifestPlugin } from '@nelsonlaidev/seo/vite'
import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { varlockVitePlugin } from '@varlock/vite-integration'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

import { SITE } from './src/lib/site.ts'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    varlockVitePlugin(),
    webManifestPlugin({ name: SITE.title, themeColor: SITE.themeColor.light, iconsDir }),
    tailwindcss(),
    devtools(),
    tanstackStart(),
    nitro({
      exportConditions: ['!unwasm'],
      traceDeps: ['@takumi-rs/core*'],
    }),
    viteReact({ compiler: true }),
  ],
})
