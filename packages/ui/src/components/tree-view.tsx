import { TreeView as TreeViewPrimitive } from '@ark-ui/react/tree-view'
import { css, cx } from '@detent/ui/css'
import { treeView } from '@detent/ui/recipes'
import { ChevronRightIcon, FileIcon, FolderIcon, FolderOpenIcon } from 'lucide-react'

import { useUITranslation } from './ui-provider'

const styles = treeView()

type Node = {
  id: string
  name: string
  children?: Node[]
}

type TreeViewProps = React.ComponentProps<typeof TreeViewPrimitive.Root<Node>> & {
  label?: string
  showOpenFolder?: boolean
  classNames?: Partial<Omit<typeof styles, 'root'>>
  getItemProps?: (node: Node) => Pick<React.ComponentProps<'div'>, 'aria-label' | 'title' | 'children'>
}

export function TreeView(props: TreeViewProps) {
  const { collection, className, label: labelProp, showOpenFolder, classNames, getItemProps, ...rest } = props

  const label = useUITranslation('treeView', labelProp)

  return (
    <TreeViewPrimitive.Root
      data-slot='tree-view'
      collection={collection}
      className={cx(styles.root, className)}
      {...rest}
    >
      <TreeViewPrimitive.Label asChild>
        <span className={css({ srOnly: true })}>{label}</span>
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
          <TreeViewPrimitive.BranchControl className={cx('group', styles.branchControl, classNames?.branchControl)}>
            <TreeViewPrimitive.BranchIndicator className={cx(styles.branchIndicator, classNames?.branchIndicator)}>
              <ChevronRightIcon
                aria-hidden='true'
                className={css({
                  boxSize: '4',
                  transitionDuration: 'control',
                  transitionProperty: 'transform, translate, scale, rotate',
                  transitionTimingFunction: 'detent',
                })}
              />
            </TreeViewPrimitive.BranchIndicator>
            <TreeViewPrimitive.BranchText className={cx(styles.branchText, classNames?.branchText)}>
              <FolderIcon
                aria-hidden='true'
                className={css(
                  { flexShrink: '0', boxSize: '4' },
                  showOpenFolder && { ':where(.group)[data-state=open] &': { display: 'none' } },
                )}
              />
              {showOpenFolder && (
                <FolderOpenIcon
                  aria-hidden='true'
                  className={css({
                    display: 'none',
                    flexShrink: '0',
                    boxSize: '4',
                    ':where(.group)[data-state=open] &': { display: 'block' },
                  })}
                />
              )}
              <span className={css({ minWidth: '0', overflowWrap: 'anywhere' })}>{node.name}</span>
            </TreeViewPrimitive.BranchText>
          </TreeViewPrimitive.BranchControl>
          <TreeViewPrimitive.BranchContent className={cx(styles.branchContent, classNames?.branchContent)}>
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
          className={cx(styles.item, classNames?.item)}
        >
          {item?.children ?? (
            <TreeViewPrimitive.ItemText
              className={css({
                display: 'flex',
                gap: '2',
                alignItems: 'flex-start',
                minWidth: '0',
                '& > svg': { color: 'muted-foreground' },
              })}
            >
              <FileIcon aria-hidden='true' className={css({ flexShrink: '0', boxSize: '4', marginTop: '0.5' })} />
              <span className={css({ minWidth: '0', overflowWrap: 'anywhere' })}>{node.name}</span>
            </TreeViewPrimitive.ItemText>
          )}
        </TreeViewPrimitive.Item>
      )}
    </TreeViewPrimitive.NodeProvider>
  )
}

export type { Node }
export { createTreeCollection } from '@ark-ui/react/tree-view'
