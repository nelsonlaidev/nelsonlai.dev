import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/cn.ts', 'src/components/*.tsx', 'src/components/button-styles.ts'],
  format: 'esm',
  platform: 'neutral',
  loader: { '.svg': 'text' },
  target: 'es2022',
  unbundle: true,
  dts: true,
  plugins: [
    {
      name: 'preserve-unchanged-modules',
      generateBundle({ dir }, bundle) {
        if (!this.meta.watchMode || !dir) return

        // Rewriting every module during HMR recreates the UI provider context.
        for (const [name, file] of Object.entries(bundle)) {
          if (file.type !== 'chunk') continue
          const output = path.join(dir, name)
          if (existsSync(output) && readFileSync(output, 'utf-8') === file.code) Reflect.deleteProperty(bundle, name)
        }
      },
    },
  ],
})
