import type { Node } from '@nelsonlaidev/ui/components/tree-view'

import { createTreeCollection, TreeView } from '@nelsonlaidev/ui/components/tree-view'
import { useState } from 'react'

const collection = createTreeCollection<Node>({
  nodeToValue: (node) => node.id,
  nodeToString: (node) => node.name,
  rootNode: {
    id: 'root',
    name: 'Root',
    children: [
      {
        id: 'components',
        name: 'Components',
        children: [
          { id: 'button', name: 'button.tsx' },
          { id: 'dialog', name: 'dialog.tsx' },
          {
            id: 'assets',
            name: 'Generated assets',
            children: [{ id: 'manifest', name: 'languagePreferencesAndLocalizationManifest.generated.json' }],
          },
        ],
      },
      { id: 'tokens', name: 'base.css' },
    ],
  },
})

export default function TreeViewPreview() {
  const [selected, setSelected] = useState<string[]>(['button'])

  return (
    <div className='grid w-full max-w-sm min-w-0 gap-4'>
      <TreeView
        collection={collection}
        selectedValue={selected}
        onSelectionChange={(details) => {
          setSelected(details.selectedValue)
        }}
        defaultExpandedValue={['components', 'assets']}
        label='UI source files'
        showOpenFolder
      />
      <output className='text-center font-mono text-xs text-muted-foreground'>
        Selected ID: {selected.join(', ') || 'none'}
      </output>
    </div>
  )
}
