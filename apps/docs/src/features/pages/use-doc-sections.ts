import { useLoaderData } from '@tanstack/react-router'
import { flattenTree } from 'fumadocs-core/page-tree'
import { useFumadocsLoader } from 'fumadocs-core/source/client'

export function useDocSections() {
  const { pages, tree } = useFumadocsLoader(useLoaderData({ from: '/_docs' }))
  const byPath = new Map(pages.map((page) => [page.path, page]))

  return tree.children.flatMap((folder) => {
    if (folder.type !== 'folder') return []

    const items = flattenTree([folder]).map((node) => {
      const page = byPath.get(node.url)
      if (!page) throw new Error(`Missing documentation page: ${node.url}`)

      return page
    })

    const first = items[0]
    return first ? [{ title: first.section, icon: folder.icon, items }] : []
  })
}
