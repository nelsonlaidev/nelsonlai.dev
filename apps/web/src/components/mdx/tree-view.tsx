import type { Node } from '@nelsonlaidev/ui/components/tree-view'

import { cn } from '@nelsonlaidev/ui/cn'
import { createTreeCollection, TreeView as UITreeView } from '@nelsonlaidev/ui/components/tree-view'
import { CheckIcon, ChevronsDownUpIcon, ChevronsUpDownIcon, CopyIcon, ListTreeIcon } from 'lucide-react'
import fileIcon from 'material-icon-theme/icons/file.svg?no-inline'
import { useMemo, useState } from 'react'
import languageIcons from 'virtual:language-icons'

import { useCopyFeedback } from '@/hooks/use-copy-feedback'
import { m } from '@/paraglide/messages'

import { mediaFigure } from './figure-styles'

const treeClassNames = {
  branchControl:
    'flex min-h-(--tree-height) cursor-pointer items-center justify-start gap-(--tree-gap) rounded-[6px] py-[.25em] pr-[.64em] pl-[.48em] text-[length:inherit] leading-[inherit] font-[550] select-none [-webkit-tap-highlight-color:transparent] focus-visible:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-muted',
  branchText:
    'items-center [&>svg]:mt-0 gap-(--tree-gap) [&>svg]:size-[1.32em] [&>svg]:fill-signal [&>svg]:text-signal-ink',
  branchIndicator:
    'order-first [&>svg]:h-[1.22em] [&>svg]:w-[.91em] [&>svg]:text-muted-foreground [&>svg]:[transition:rotate_140ms] motion-reduce:[&>svg]:transition-none',
  branchContent: 'ms-(--tree-indent) animate-none! overflow-visible ps-0',
  item: 'group/file flex min-h-(--tree-height) cursor-pointer items-center gap-(--tree-gap) rounded-[6px] py-[.25em] pr-[.64em] pl-[calc(.48em+var(--tree-indent))] text-[length:inherit] leading-[inherit] text-[color-mix(in_srgb,var(--foreground)_82%,var(--background))] select-none [--elbow:var(--tree-elbow)] [-webkit-tap-highlight-color:transparent] focus-visible:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-muted pointer-fine:hover:text-foreground',
}

type TreeViewProps = {
  collection: Node
  title?: string
  id?: string
  defaultExpandedValue?: string[]
}

export function TreeView(props: TreeViewProps) {
  const { collection, defaultExpandedValue, id, title } = props
  const [expanded, setExpanded] = useState(() => defaultExpandedValue ?? [])
  const [focused, setFocused] = useState<string | null>(null)
  const { copied, copy, showHint, inputProps } = useCopyFeedback(m.blog_file_tree_copied())
  const tree = useMemo(
    () =>
      createTreeCollection({
        nodeToValue: (node) => node.id,
        nodeToString: (node) => node.name,
        rootNode: collection,
      }),
    [collection],
  )

  const label = title ?? (collection.name || m.blog_file_tree_title())
  const folders = tree.getBranchValues(collection, { depth: 1 })
  const open = folders.some((path) => expanded.includes(path))
  const toggleLabel = open ? m.blog_file_tree_collapse() : m.blog_file_tree_expand()

  return (
    <figure
      id={id}
      dir='ltr'
      data-file-tree=''
      {...inputProps}
      className={cn(
        mediaFigure,
        'scroll-mt-[4.7rem] border border-edge bg-panel font-mono text-[max(.855em,.875rem)]/control font-book tracking-tight wrap-anywhere text-foreground',
        '[--tree-elbow:1.98em] [--tree-gap:.62em] [--tree-height:max(2.32em,34px)] [--tree-indent:1.53em] [--tree-pad:1.1em]',
        '[--tree-guide:calc(.93em-var(--tree-indent))] [--tree-line:color-mix(in_srgb,var(--foreground)_18%,transparent)]',
        'compact-tree:text-[clamp(.875rem,.86em,1rem)] compact-tree:[--tree-elbow:1.62em] compact-tree:[--tree-gap:.4em] compact-tree:[--tree-height:max(44px,2.32em)] compact-tree:[--tree-indent:1.3em] compact-tree:[--tree-pad:.86em]',
      )}
    >
      <figcaption className='flex min-h-[3.35em] items-center gap-[.72em] border-b bg-[color-mix(in_srgb,var(--muted)_64%,var(--panel))] py-0.75 pr-[.55em] pl-(--tree-pad) font-[550]'>
        <ListTreeIcon aria-hidden='true' className='size-[1.22em] shrink-0 text-muted-foreground' strokeWidth={1.7} />
        <span className='min-w-0'>{label}</span>
        {folders.length > 0 && (
          <button
            type='button'
            className='ml-auto grid size-(--tree-height) shrink-0 place-items-center rounded-[7px] text-copy hover:bg-border focus-visible:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-muted [&>svg]:size-[1.22em]'
            title={toggleLabel}
            aria-label={toggleLabel}
            onClick={() => {
              // Keep the tree reachable by Tab after collapsing a focused descendant.
              if (open) setFocused(null)
              setExpanded(open ? [] : tree.getBranchValues())
            }}
          >
            {open ? (
              <ChevronsDownUpIcon aria-hidden='true' strokeWidth={1.7} />
            ) : (
              <ChevronsUpDownIcon aria-hidden='true' strokeWidth={1.7} />
            )}
          </button>
        )}
      </figcaption>
      <UITreeView
        label={label}
        collection={tree}
        className='rounded-none border-0 bg-transparent px-[.6em] py-[.7em] sm:p-[.7em_.6em] compact-tree:p-[.4em]!'
        showOpenFolder
        classNames={treeClassNames}
        focusedValue={focused}
        onFocusChange={({ focusedValue }) => {
          setFocused(focusedValue)
        }}
        expandedValue={expanded}
        onExpandedChange={({ expandedValue }) => {
          setExpanded(expandedValue)
        }}
        selectedValue={[]}
        onSelectionChange={({ selectedNodes }) => {
          const file = selectedNodes[0]
          if (file && !file.children) void copy(file.id, file.id)
        }}
        getItemProps={(node) => {
          const action = `${m.blog_file_tree_copy()} · ${node.id}`
          const extension = node.name.split('.').at(-1)?.toLowerCase() ?? ''

          return {
            'aria-label': action,

            children: (
              <>
                <img src={languageIcons.get(extension) ?? fileIcon} alt='' className='size-[1.22em] shrink-0' />
                <span className='min-w-0'>{node.name}</span>
                <span aria-hidden='true' data-copy-hint='' data-visible={showHint && copied === node.id}>
                  {copied === node.id ? m.blog_file_tree_copied() : m.blog_file_tree_copy()}
                </span>
                {copied === node.id ? (
                  <CheckIcon
                    aria-hidden='true'
                    className='ml-auto size-[1.1em] shrink-0 text-signal-ink'
                    strokeWidth={1.7}
                  />
                ) : (
                  <CopyIcon
                    className='ml-auto size-[1.1em] shrink-0 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)_and_(width>700px)]:group-[:not(:hover,:focus-visible)]/file:opacity-0'
                    strokeWidth={1.7}
                  />
                )}
              </>
            ),
          }
        }}
      />
      <output className='sr-only'>{showHint && `${m.blog_file_tree_copied()} · ${copied}`}</output>
    </figure>
  )
}
