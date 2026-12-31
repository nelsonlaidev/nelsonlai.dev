import { TreeView as TreeViewPrimitive } from '@ark-ui/react/tree-view'
import { cn } from '@nelsonlaidev/ui/cn'
import { ChevronRightIcon, FileIcon, FolderIcon, FolderOpenIcon } from 'lucide-react'

import { useUITranslation } from './ui-provider'

type Node = {
  id: string
  name: string
  children?: Node[]
}

type TreeViewProps = React.ComponentProps<typeof TreeViewPrimitive.Root<Node>> & {
  label?: string
  showOpenFolder?: boolean
  classNames?: Partial<Record<'branchControl' | 'branchText' | 'branchIndicator' | 'branchContent' | 'item', string>>
  getItemProps?: (node: Node) => Pick<React.ComponentProps<'div'>, 'aria-label' | 'title' | 'children'>
}

export function TreeView(props: TreeViewProps) {
  const { collection, className, label: labelProp, showOpenFolder, classNames, getItemProps, ...rest } = props

  const label = useUITranslation('treeView', labelProp)

  return (
    <TreeViewPrimitive.Root
      data-slot='tree-view'
      collection={collection}
      className={cn('min-w-0 rounded-xl border bg-panel p-1 font-mono sm:p-2', className)}
      {...rest}
    >
      <TreeViewPrimitive.Label asChild>
        <span className='sr-only'>{label}</span>
      </TreeViewPrimitive.Label>
      <TreeViewPrimitive.Tree>
        {collection.rootNode.children?.map((node, index) => (
          <TreeViewNode
            key={node.id}
            node={node}
            indexPath={[index]}
            showOpenFolder={showOpenFolder}
            classNames={classNames}
            getItemProps={getItemProps}
          />
        ))}
      </TreeViewPrimitive.Tree>
    </TreeViewPrimitive.Root>
  )
}

type TreeViewNodeProps = TreeViewPrimitive.NodeProviderProps<Node> &
  Pick<TreeViewProps, 'getItemProps' | 'classNames' | 'showOpenFolder'>

export function TreeViewNode(props: TreeViewNodeProps) {
  const { node, indexPath, classNames, showOpenFolder, getItemProps } = props
  const item = node.children ? undefined : getItemProps?.(node)

  return (
    <TreeViewPrimitive.NodeProvider data-slot='tree-view-node' node={node} indexPath={indexPath}>
      {node.children ? (
        <TreeViewPrimitive.Branch>
          <TreeViewPrimitive.BranchControl
            className={cn(
              'group flex detent-item items-center justify-between rounded-md px-2.5 py-2 text-caption/5 wrap-anywhere hover:bg-accent hover:text-accent-foreground focus-visible:-outline-offset-2 data-selected:bg-accent',
              classNames?.branchControl,
            )}
          >
            <TreeViewPrimitive.BranchIndicator
              className={cn('order-last shrink-0 data-[state=open]:[&>svg]:rotate-90', classNames?.branchIndicator)}
            >
              <ChevronRightIcon
                aria-hidden='true'
                className='size-4 transition-transform duration-(--control) ease-detent'
              />
            </TreeViewPrimitive.BranchIndicator>
            <TreeViewPrimitive.BranchText
              className={cn(
                'flex min-w-0 items-start gap-2 [&>svg]:mt-0.5 [&>svg]:text-muted-foreground group-data-selected:[&>svg]:text-signal-ink',
                classNames?.branchText,
              )}
            >
              <FolderIcon
                aria-hidden='true'
                className={cn('size-4 shrink-0', showOpenFolder && 'group-data-[state=open]:hidden')}
              />
              {showOpenFolder && (
                <FolderOpenIcon aria-hidden='true' className='hidden size-4 shrink-0 group-data-[state=open]:block' />
              )}
              <span className='min-w-0 wrap-anywhere'>{node.name}</span>
            </TreeViewPrimitive.BranchText>
          </TreeViewPrimitive.BranchControl>
          <TreeViewPrimitive.BranchContent
            className={cn(
              'ms-[clamp(.4rem,2vw,1.125rem)] overflow-hidden ps-1 motion-reduce:animate-none data-open:animate-tree-view-content-down data-closed:animate-tree-view-content-up',
              // The indent guide is the first child. Draw an elbow for each row and continue the line between siblings.
              '*:not-first:relative *:not-first:before:pointer-events-none *:not-first:before:absolute *:not-first:before:top-0 *:not-first:before:left-(--tree-guide,-.25rem)',
              '*:not-first:before:h-[calc(var(--tree-height,2.25rem)/2)] *:not-first:before:w-(--elbow,.84em) *:not-first:before:rounded-bl-[6px] *:not-first:before:border-b *:not-first:before:border-l *:not-first:before:border-(--tree-line,var(--border))',
              '*:not-first:data-selected:before:w-1',
              '*:not-first:not-last:after:pointer-events-none *:not-first:not-last:after:absolute *:not-first:not-last:after:top-[calc(var(--tree-height,2.25rem)/2-6px)] *:not-first:not-last:after:bottom-0 *:not-first:not-last:after:left-(--tree-guide,-.25rem) *:not-first:not-last:after:border-l *:not-first:not-last:after:border-(--tree-line,var(--border))',
              classNames?.branchContent,
            )}
          >
            <TreeViewPrimitive.BranchIndentGuide />
            {node.children.map((child, index) => (
              <TreeViewNode
                key={child.id}
                node={child}
                indexPath={[...indexPath, index]}
                showOpenFolder={showOpenFolder}
                classNames={classNames}
                getItemProps={getItemProps}
              />
            ))}
          </TreeViewPrimitive.BranchContent>
        </TreeViewPrimitive.Branch>
      ) : (
        <TreeViewPrimitive.Item
          aria-label={item?.['aria-label']}
          title={item?.title}
          className={cn(
            'relative detent-item rounded-md px-2.5 py-2 text-caption/5 wrap-anywhere hover:bg-accent hover:text-accent-foreground focus-visible:-outline-offset-2 data-selected:bg-accent',
            classNames?.item,
          )}
        >
          {item?.children ?? (
            <TreeViewPrimitive.ItemText className='flex min-w-0 items-start gap-2 [&>svg]:text-muted-foreground data-selected:[&>svg]:text-signal-ink'>
              <FileIcon aria-hidden='true' className='mt-0.5 size-4 shrink-0' />
              <span className='min-w-0 wrap-anywhere'>{node.name}</span>
            </TreeViewPrimitive.ItemText>
          )}
        </TreeViewPrimitive.Item>
      )}
    </TreeViewPrimitive.NodeProvider>
  )
}

export type { Node }
export { createTreeCollection } from '@ark-ui/react/tree-view'
