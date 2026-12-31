// cspell:words Neighbour
import { findNeighbour, flattenTree } from 'fumadocs-core/page-tree'
import { llms, loader } from 'fumadocs-core/source'
import { lucideIconsPlugin } from 'fumadocs-core/source/plugins/lucide-icons'

import { ENV } from '@/env'
import { getDocUrls } from '@/lib/navigation'
import { SITE } from '@/lib/site'

import { collection } from './documents'

export const source = loader(collection.toFumadocsSource(), {
  baseUrl: '/',
  plugins: [lucideIconsPlugin()],
  pageTree: { sort: { by: 'name' } },
})

const tree = source.getPageTree()

export const pages = tree.children.flatMap((folder) => {
  if (folder.type !== 'folder') throw new Error('Expected a documentation section')

  const title = source.getNodeMeta(folder)?.data.title
  if (!title || !folder.icon) {
    throw new Error(`Missing section title or unknown icon: ${folder.$id}`)
  }

  return flattenTree([folder]).map((node) => {
    const page = source.getNodePage(node)
    if (!page?.data.title || !page.data.description) throw new Error(`Missing page or front matter: ${node.url}`)

    const { previous, next } = findNeighbour(tree, node.url)
    const prevPage = previous && source.getNodePage(previous)
    const nextPage = next && source.getNodePage(next)

    return {
      ...getDocUrls(page.slugs),
      file: page.path,
      slug: page.slugs.at(-1) ?? 'index',
      section: title,
      title: page.data.title,
      description: page.data.description,
      previous: prevPage && { splat: getDocUrls(prevPage.slugs).splat, title: prevPage.data.title },
      next: nextPage && { splat: getDocUrls(nextPage.slugs).splat, title: nextPage.data.title },
    }
  })
})

export type Page = (typeof pages)[number]

export const docsLlms = llms(source, {
  renderUrl: (node) => new URL(node.url, ENV.SITE_URL).href,
  renderPage: async (page) => {
    const title = page.url === '/' ? SITE.name : page.data.title
    const url = new URL(page.url, ENV.SITE_URL)
    const body = await page.data.getText('processed')

    return `# ${title} (${url})\n\n${page.data.description}\n\n${body}`
  },
})
