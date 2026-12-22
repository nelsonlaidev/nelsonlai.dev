import type { Plugin } from 'vite'

import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'

import jp from '@fontsource-variable/noto-sans-jp/unicode.json' with { type: 'json' }
import sc from '@fontsource-variable/noto-sans-sc/unicode.json' with { type: 'json' }
import tc from '@fontsource-variable/noto-sans-tc/unicode.json' with { type: 'json' }

const moduleId = 'virtual:og-fonts'

// Only bundle subsets required by localized copy and MDX metadata. Keep every
// subset available in development so a new post can introduce new characters.
export function ogFontsPlugin(): Plugin {
  let production = false
  return {
    name: 'og-fonts',
    configResolved(config) {
      production = config.command === 'build'
    },
    resolveId(id) {
      return id === moduleId ? `\0${moduleId}` : null
    },
    load(id) {
      if (id !== `\0${moduleId}`) return
      const root = path.resolve(import.meta.dirname, '..')
      const inputs = globSync(['messages/*.json', 'content/**/*.mdx'], { cwd: root })
      const copy = inputs.map((input) => {
        const file = path.join(root, input)
        this.addWatchFile(file)

        const source = readFileSync(file, 'utf-8').replaceAll('\r\n', '\n')
        const parts = input.split(path.sep)
        if (input.endsWith('.json')) return { locale: path.basename(input, '.json'), text: source }

        const end = source.indexOf('\n---\n', 3)
        return { locale: parts[2], text: end === -1 ? source : source.slice(0, end) }
      })

      const scripts: string[] = []
      for (const [name, ranges] of Object.entries({ tc, sc, jp })) {
        const characters = new Set<number>()
        for (const { locale, text } of copy) {
          if (name !== 'jp' && locale === 'ja') continue
          if (name !== 'sc' && locale === 'zh-CN') continue
          if (name !== 'tc' && locale === 'zh-TW') continue
          for (const char of text) characters.add(char.codePointAt(0) ?? 0)
        }
        const subsets: string[] = []
        for (const [key, range] of Object.entries(ranges)) {
          if (!key.startsWith('[')) continue
          const points: number[] = []
          for (const part of range.split(',')) {
            const [low = '', high = low] = part.trim().slice(2).split('-')
            const end = Number.parseInt(high, 16)
            for (let point = Number.parseInt(low, 16); point <= end; point += 1) {
              // CJK radicals start at U+2E80. Geist supplies Latin text and punctuation.
              if (point >= 11_904 && (!production || characters.has(point))) points.push(point)
            }
          }
          if (points.length === 0) continue
          const family = `noto-sans-${name}`
          const file = `@fontsource-variable/${family}/files/${family}-${key.slice(1, -1)}-wght-normal.woff2?inline`
          subsets.push(`{points:[${points.join(',')}],load:()=>import('${file}')}`)
        }
        scripts.push(`${name}:[${subsets.join(',')}]`)
      }
      return `export default {${scripts.join(',')}}`
    },
  }
}
