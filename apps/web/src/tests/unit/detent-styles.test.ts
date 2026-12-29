// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, constants } from 'node:zlib'

import { detent } from '@nelsonlaidev/ui/vite'
import tailwindcss from '@tailwindcss/vite'
import { build } from 'vite'
import { assert, expect, test } from 'vitest'

test('Detent scans runtime imports and their dependencies without including the entire library', async ({
  onTestFinished,
}) => {
  const root = mkdtempSync(path.join(import.meta.dirname, 'detent-'))
  onTestFinished(() => {
    rmSync(root, { recursive: true, force: true })
  })
  mkdirSync(path.join(root, 'src/tests'), { recursive: true })
  mkdirSync(path.join(root, 'shared'))
  const selectedCss = path.join(root, 'src/index.css')
  writeFileSync(selectedCss, "@import '@nelsonlaidev/ui/base.css';\n@import './styles/ui.generated.css';")
  writeFileSync(
    path.join(root, 'src/app.tsx'),
    `
    import { Input } from '@nelsonlaidev/ui/components/input'
    import type { Table } from '@nelsonlaidev/ui/components/table'
    import { type Drawer } from '@nelsonlaidev/ui/components/drawer'
    // import { Chart } from '@nelsonlaidev/ui/components/chart'
    const load = () => import('@nelsonlaidev/ui/components/toast')
  `,
  )
  writeFileSync(path.join(root, 'shared/index.ts'), "export { Label } from '@nelsonlaidev/ui/components/label'")
  for (const name of ['src/tests/table.ts', 'src/table.test.ts', 'src/table.stories.tsx']) {
    writeFileSync(path.join(root, name), "import { Table } from '@nelsonlaidev/ui/components/table'")
  }

  const result = await build({
    root,
    configFile: false,
    logLevel: 'error',
    plugins: [detent({ sources: ['src', 'shared'] }), tailwindcss()],
    build: {
      write: false,
      rolldownOptions: {
        input: {
          selected: selectedCss,
          full: fileURLToPath(import.meta.resolve('@nelsonlaidev/ui/globals.css')),
        },
        output: { assetFileNames: '[name][extname]' },
      },
    },
  })

  const generated = readFileSync(path.join(root, 'src/styles/ui.generated.css'), 'utf-8')
  expect(generated.match(/styles\/[\w-]+\.css/g)).toEqual(['styles/input.css', 'styles/label.css', 'styles/toast.css'])

  assert('output' in result)
  const selected = result.output.find((file) => file.fileName === 'selected.css')
  const full = result.output.find((file) => file.fileName === 'full.css')
  assert(selected?.type === 'asset' && full?.type === 'asset')

  // Toast uses Spinner and Button, which gets its variants from button-styles.
  expect(selected.source).toContain('.animate-spin{')
  expect(selected.source).toContain('.shadow-key{')
  expect(selected.source).toContain(':read-only{')
  for (const selector of ['.caption-bottom{', '.prose{', 'pre.shiki']) {
    expect(full.source).toContain(selector)
    expect(selected.source).not.toContain(selector)
  }

  const options = { params: { [constants.BROTLI_PARAM_QUALITY]: 10 } }
  expect(brotliCompressSync(selected.source, options).length).toBeLessThan(
    brotliCompressSync(full.source, options).length / 2,
  )
})
