import type { Node } from '@nelsonlaidev/ui/components/tree-view'

import { createTreeCollection, TreeView } from '@nelsonlaidev/ui/components/tree-view'

const collection = createTreeCollection<Node>({
  nodeToValue: (node) => node.id,
  nodeToString: (node) => node.name,
  rootNode: { id: 'root', name: 'Files', children: [] },
})

export default function EmptyTree() {
  return collection.rootNode.children?.length ? (
    <TreeView collection={collection} label='Source files' />
  ) : (
    <p className='text-muted-foreground'>This folder has no files yet.</p>
  )
}
