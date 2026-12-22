import type { PluggableList } from 'unified'
import type { TOC } from './types'

import remarkGfm from 'remark-gfm'
import remarkMdx from 'remark-mdx'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'

import { rehypeCode } from './rehype/rehype-code'
import { rehypeInlineCode } from './rehype/rehype-inline-code'
import { remarkHeadings } from './remark/remark-headings'

export const remarkPlugins: PluggableList = [remarkGfm, remarkHeadings]
export const rehypePlugins: PluggableList = [rehypeCode, rehypeInlineCode]

/** Extract headings and estimate reading time with a single parse of the localized document. */
export async function getDocumentStats(content: string) {
  const processor = unified().use(remarkParse).use(remarkMdx).use(remarkGfm).use(remarkHeadings)
  const file = { value: content, data: { toc: [] as TOC[] } }
  const tree = processor.parse(content)
  await processor.run(tree, file)

  // Estimate prose separately from code so identifiers and punctuation do not inflate the word count.
  let codeLines = 0
  let characters = 0
  let words = 0
  visit(tree, (node) => {
    if (node.type === 'code') {
      codeLines += node.value.split('\n').filter((line) => line.trim()).length
      return
    }
    if (node.type !== 'text' && node.type !== 'inlineCode') return
    const western = node.value.replaceAll(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu, () => {
      characters += 1
      return ' '
    })
    words += western.match(/[\p{L}\p{N}]+(?:['’_-][\p{L}\p{N}]+)*/gu)?.length ?? 0
  })
  const minutes = Math.max(1, Math.ceil((words * 2 + characters + codeLines * 10) / 400))
  return { toc: file.data.toc, minutes }
}

export type { TOC } from './types'
