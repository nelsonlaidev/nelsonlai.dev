import type { Root } from 'hast'
import type { BundledLanguage, Highlighter } from 'shiki'

import { bundledLanguages, bundledLanguagesInfo, getSingletonHighlighter } from 'shiki'
import { createOnigurumaEngine } from 'shiki/engine/oniguruma'
import { visit } from 'unist-util-visit'

import { INLINE_SHIKI_THEMES } from '../theme'

export const inlineShikiRegex = /^(.*?)\{:(.*)\}$/
export const languageNames = new Map<string, string>()

for (const language of bundledLanguagesInfo) {
  languageNames.set(language.id, language.name)
  for (const alias of language.aliases ?? []) languageNames.set(alias, language.name)
}

const engine = createOnigurumaEngine(import('shiki/wasm'))

function isBundled(value: string): value is BundledLanguage {
  return Object.hasOwn(bundledLanguages, value)
}

const prepared = new WeakMap<Root, Promise<Highlighter>>()

export async function documentHighlighter(tree: Root) {
  const existing = prepared.get(tree)
  if (existing) return existing

  const languages = new Set<BundledLanguage>()

  visit(tree, 'element', (node, _index, parent) => {
    if (node.tagName !== 'code') return

    const child = node.children[0]
    let language: string | undefined

    if (parent?.type === 'element' && parent.tagName === 'pre') {
      const classes = node.properties.className
      const names = Array.isArray(classes) ? classes.join(' ') : ''

      language = /(?:^|\s)language-(\S+)/.exec(names)?.[1]
    } else if (child?.type === 'text') {
      language = inlineShikiRegex.exec(child.value)?.[2]
    }

    if (language && isBundled(language)) languages.add(language)
  })

  const highlighter = getSingletonHighlighter({
    engine,
    themes: Object.values(INLINE_SHIKI_THEMES),
    langs: [...languages],
  })
  prepared.set(tree, highlighter)
  return highlighter
}
