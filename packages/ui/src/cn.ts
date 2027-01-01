import { createCn } from 'cn/config'

// Register Detent scales so, for example, font-heading overrides a weight without removing font-mono.
export const cn = createCn({
  extend: {
    theme: {
      'font-weight': ['book', 'emphasis', 'heading', 'strong'],
      text: ['caption', 'detail', 'compact', 'body', 'control'],
      tracking: ['control', 'interface', 'label', 'subheading', 'heading', 'display'],
      leading: ['display', 'heading', 'control', 'compact', 'copy', 'reading'],
      radius: ['control', 'panel', 'dialog'],
      shadow: ['key', 'float', 'modal', 'popup', 'dialog', 'selected'],
      ease: ['detent'],
      animate: [
        'enter',
        'exit',
        'menu-enter',
        'menu-exit',
        'menu-shade',
        'menu-dim',
        'skeleton-breathe',
        'tree-view-content-down',
        'tree-view-content-up',
      ],
    },
  },
})
