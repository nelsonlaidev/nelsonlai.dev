import type { Node } from '@detent/ui/components/tree-view'

import { createTreeCollection, TreeView } from '@detent/ui/components/tree-view'
import { css } from '@detent/ui/css'
import { useState } from 'react'

import preview from '../.storybook/preview'

const meta = preview.meta({
  parameters: {
    docs: {
      description: {
        component: 'Arrow keys navigate nested files. The inset mark and selection state identify the active file.',
      },
    },
  },
  title: 'Data/Tree view',
})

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
            id: 'nested',
            name: 'Nested folder',
            children: [
              { id: 'readme', name: 'A long documentation filename that demonstrates wrapping.md' },
              {
                id: 'assets',
                name: 'Generated assets',
                children: [{ id: 'manifest', name: 'languagePreferencesAndLocalizationManifest.generated.json' }],
              },
            ],
          },
        ],
      },
      { id: 'tokens', name: 'globals.css' },
    ],
  },
})

function TreeExample(props: { narrow?: boolean }) {
  const [selected, setSelected] = useState<string[]>([])

  return (
    <div
      className={
        props.narrow
          ? css({ maxWidth: '72', '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })
          : css({ maxWidth: 'md', '& > :where(:not(:last-child))': { marginBlockEnd: '4' } })
      }
    >
      <TreeView
        collection={collection}
        selectedValue={selected}
        onSelectionChange={(details) => {
          setSelected(details.selectedValue)
        }}
        defaultExpandedValue={props.narrow ? ['components', 'nested', 'assets'] : ['components']}
        label='UI source files'
      />
      <output>Selected: {selected.join(', ') || 'none'}</output>
    </div>
  )
}

export const ControlledSelection = meta.story({
  render: () => <TreeExample />,
})

const emptyCollection = createTreeCollection<Node>({
  nodeToValue: (node) => node.id,
  nodeToString: (node) => node.name,
  rootNode: { id: 'root', name: 'Empty', children: [] },
})

export const Empty = meta.story({
  render: () => (
    <div className={css({ maxWidth: 'md', '& > :where(:not(:last-child))': { marginBlockEnd: '3' } })}>
      <TreeView collection={emptyCollection} label='Empty file tree' />
      <p className={css({ color: 'muted-foreground', fontSize: 'sm', lineHeight: 'sm' })}>
        The component has no built-in empty message; the caller supplies this explanation.
      </p>
    </div>
  ),
})

export const LongNames = meta.story({ render: () => <TreeExample narrow /> })
