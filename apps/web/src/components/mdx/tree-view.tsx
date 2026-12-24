import type { Node } from '@detent/ui/components/tree-view'

import { createTreeCollection, TreeView as UITreeView } from '@detent/ui/components/tree-view'
import { css, cx } from '@detent/ui/css'
import { CheckIcon, ChevronsDownUpIcon, ChevronsUpDownIcon, CopyIcon, ListTreeIcon } from 'lucide-react'
import fileIcon from 'material-icon-theme/icons/file.svg?no-inline'
import { useMemo, useState } from 'react'
import languageIcons from 'virtual:language-icons'

import { useCopyFeedback } from '@/hooks/use-copy-feedback'
import { m } from '@/paraglide/messages'

import { mediaFigure } from './figure-styles'

const focusClassName = css({
  _focusVisible: {
    outlineOffset: '[-2px]',
    outlineWidth: '2px',
    outlineColor: 'var(--focus)',
    backgroundColor: 'muted',
    outlineStyle: 'solid',
  },
  _active: { backgroundColor: 'muted' },
})

const rowClassName = cx(
  css({
    cursor: 'pointer',
    display: 'flex',
    gap: 'var(--tree-gap)',
    alignItems: 'center',
    borderRadius: '[6px]',
    minHeight: 'var(--tree-height)',
    paddingBlock: '[.25em]',
    paddingRight: '[.64em]',
    fontSize: 'inherit',
    lineHeight: 'inherit',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
  }),
  focusClassName,
)

const treeClassNames = {
  branchControl: cx(rowClassName, css({ justifyContent: 'flex-start', paddingLeft: '[.48em]', fontWeight: '[550]' })),
  branchText: css({
    gap: 'var(--tree-gap)',
    alignItems: 'center',
    '& > svg': { boxSize: '[1.32em]', marginTop: '0', color: 'signal-ink', fill: 'signal' },
  }),
  branchIndicator: css({
    order: -9999,
    '& > svg': { width: '[.91em]', height: '[1.22em]', color: 'muted-foreground', transition: '[rotate 140ms]' },
    _motionReduce: { '& > svg': { transitionProperty: 'none' } },
  }),
  branchContent: css({
    marginInlineStart: 'var(--tree-indent)',
    paddingInlineStart: '0',
    overflow: 'visible',
    animation: '[none]',
  }),
  item: cx(
    rowClassName,
    'file-row',
    css({
      paddingLeft: '[calc(.48em + var(--tree-indent))]',
      color: '[color-mix(in srgb, {colors.foreground} 82%, {colors.background})]',
      '--elbow': 'var(--tree-elbow)',
      _pointerFine: { _hover: { color: 'foreground' } },
    }),
  ),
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
      className={cx(
        mediaFigure,
        css({
          borderColor: 'var(--edge)',
          borderWidth: '1px',
          color: 'foreground',
          fontFamily: 'mono',
          fontSize: '[max(.855em, .875rem)]',
          fontWeight: 'book',
          letterSpacing: 'tight',
          lineHeight: 'control',
          backgroundColor: 'panel',
          overflowWrap: 'anywhere',
          scrollMarginTop: '[4.7rem]',
          '--tree-elbow': '1.98em',
          '--tree-gap': '.62em',
          '--tree-height': 'max(2.32em, 34px)',
          '--tree-indent': '1.53em',
          '--tree-pad': '1.1em',
          '--tree-guide': 'calc(.93em - var(--tree-indent))',
          '--tree-line': 'color-mix(in srgb, {colors.foreground} 18%, transparent)',
          _compactTree: {
            fontSize: '[clamp(.875rem, .86em, 1rem)]',
            '--tree-elbow': '1.62em',
            '--tree-gap': '.4em',
            '--tree-height': 'max(44px, 2.32em)',
            '--tree-indent': '1.3em',
            '--tree-pad': '.86em',
          },
        }),
      )}
    >
      <figcaption
        className={css({
          display: 'flex',
          gap: '[.72em]',
          alignItems: 'center',
          borderBottomWidth: '1px',
          minHeight: '[3.35em]',
          paddingBlock: '0.75',
          paddingLeft: 'var(--tree-pad)',
          paddingRight: '[.55em]',
          fontWeight: '[550]',
          backgroundColor: '[color-mix(in srgb, {colors.muted} 64%, {colors.panel})]',
        })}
      >
        <ListTreeIcon
          aria-hidden='true'
          className={css({ flexShrink: '0', boxSize: '[1.22em]', color: 'muted-foreground' })}
          strokeWidth={1.7}
        />
        <span className={css({ minWidth: '0' })}>{label}</span>
        {folders.length > 0 && (
          <button
            type='button'
            className={cx(
              css({
                display: 'grid',
                flexShrink: '0',
                borderRadius: '[7px]',
                boxSize: 'var(--tree-height)',
                marginLeft: 'auto',
                color: 'copy',
                placeItems: 'center',
                _hover: { backgroundColor: 'border' },
                '& > svg': { boxSize: '[1.22em]' },
              }),
              focusClassName,
            )}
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
        className={css({
          borderRadius: 'none',
          borderWidth: '0px',
          paddingInline: '[.6em]',
          paddingBlock: '[.7em]',
          backgroundColor: 'transparent',
          sm: { padding: '[.7em .6em]' },
          _compactTree: { padding: '[.4em]' },
        })}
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
                <img
                  src={languageIcons.get(extension) ?? fileIcon}
                  alt=''
                  className={css({ flexShrink: '0', boxSize: '[1.22em]' })}
                />
                <span className={css({ minWidth: '0' })}>{node.name}</span>
                <span aria-hidden='true' data-copy-hint='' data-visible={showHint && copied === node.id}>
                  {copied === node.id ? m.blog_file_tree_copied() : m.blog_file_tree_copy()}
                </span>
                {copied === node.id ? (
                  <CheckIcon
                    aria-hidden='true'
                    className={css({ flexShrink: '0', boxSize: '[1.1em]', marginLeft: 'auto', color: 'signal-ink' })}
                    strokeWidth={1.7}
                  />
                ) : (
                  <CopyIcon
                    className={css({
                      flexShrink: '0',
                      boxSize: '[1.1em]',
                      marginLeft: 'auto',
                      color: 'muted-foreground',
                      '@media (hover:hover) and (pointer:fine) and (width>700px)': {
                        ':where(.file-row):is(:not(:hover, :focus-visible)) &': { opacity: 0 },
                      },
                    })}
                    strokeWidth={1.7}
                  />
                )}
              </>
            ),
          }
        }}
      />
      <output className={css({ srOnly: true })}>{showHint && `${m.blog_file_tree_copied()} · ${copied}`}</output>
    </figure>
  )
}
