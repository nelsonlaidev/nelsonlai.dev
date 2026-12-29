// Based on wevm/vocs (MIT License)
// Copyright (c) weth, LLC
// Source: https://github.com/wevm/vocs/blob/75e0cfc874e7abe8648be139a8554e1fe87a18d1/src/vite/plugins/rehype/inline-shiki.ts
//
// Based on shikijs/shiki (MIT License)
// Copyright (c) Pine Wu and Anthony Fu
// Source: https://github.com/shikijs/shiki/blob/481135b16287d7dabc2e155f427af63d3ff3536d/packages/rehype/src/index.ts
//
// Modified by: Nelson Lai
import type { Root } from 'hast'
import type { Highlighter } from 'shiki'

import { visit } from 'unist-util-visit'

import { INLINE_SHIKI_THEMES } from '../theme'
import { documentHighlighter, inlineShikiRegex } from './highlighter'

function getScopeColor(highlighter: Highlighter, theme: string, scope: string): string {
  return (
    highlighter.getTheme(theme).settings.find(({ scope: themeScope }) => themeScope?.includes(scope))?.settings
      .foreground ?? 'inherit'
  )
}

async function transformer(tree: Root) {
  const highlighter = await documentHighlighter(tree)

  visit(tree, 'element', (node, index, parent) => {
    if (node.tagName !== 'code' || !parent || typeof index !== 'number') return
    if (parent.type === 'element' && parent.tagName === 'pre') return

    const childNode = node.children[0]

    if (childNode?.type !== 'text') return

    const match = inlineShikiRegex.exec(childNode.value)
    if (!match) return

    const [, code, lang] = match

    if (!code || !lang) return

    const isLang = !lang.startsWith('.')
    // Keep unknown suffixes literal instead of failing the entire document.
    if (
      isLang &&
      !['plaintext', 'text', 'txt', 'ansi'].includes(lang) &&
      !highlighter.getLoadedLanguages().includes(lang)
    )
      return

    const hast = highlighter.codeToHast(code, {
      themes: INLINE_SHIKI_THEMES,
      defaultColor: false,
      lang: isLang ? lang : 'plaintext',
    })

    const preNode = hast.children[0]

    if (preNode?.type !== 'element') return
    if (preNode.tagName !== 'pre') return

    const inlineCode = preNode.children[0]
    if (inlineCode?.type !== 'element') return

    // Set the color by scope if language is not specified
    // For example: `myFunction{:.entity.name.function}`
    if (!isLang) {
      const spanNode = inlineCode.children[0]

      if (spanNode?.type !== 'element') return
      if (spanNode.tagName !== 'span') return

      spanNode.properties.style = Object.entries(INLINE_SHIKI_THEMES)
        .map(([mode, theme]) => `--shiki-${mode}:${getScopeColor(highlighter, theme, lang.slice(1))}`)
        .join(';')
    }

    inlineCode.properties.className = ['shiki']

    parent.children.splice(index, 1, inlineCode)
  })
}

export function rehypeInlineCode() {
  return transformer
}
