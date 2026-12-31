import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/cn.ts', 'src/vite.ts', 'src/components/*.tsx', 'src/components/button-styles.ts'],
  format: 'esm',
  platform: 'neutral',
  loader: { '.svg': 'text' },
  deps: { neverBundle: [/^node:/] },
  target: 'es2022',
  unbundle: true,
  dts: true,
  plugins: [
    {
      name: 'component-style-sources',
      generateBundle({ dir }, bundle) {
        if (!dir) return

        const styles = path.join(dir, 'styles')

        // Follow local imports before the watch plugin removes unchanged chunks.
        for (const [name, entry] of Object.entries(bundle)) {
          if (entry.type !== 'chunk' || !name.startsWith('components/') || !name.endsWith('.js')) continue

          const chunks = new Set([name])
          const sources = new Set<string>()
          for (const id of chunks) {
            const chunk = bundle[id]
            if (chunk?.type !== 'chunk') continue

            for (const dependency of [...chunk.imports, ...chunk.dynamicImports]) chunks.add(dependency)
            for (const file of chunk.moduleIds) {
              const relative = path.relative(styles, file).split(path.sep).join('/')
              sources.add(`@source '${relative}';`)
            }
          }

          this.emitFile({
            type: 'asset',
            fileName: `styles/${path.basename(name, '.js')}.css`,
            source: `${[...sources].toSorted().join('\n')}\n`,
          })
        }
      },
    },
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
