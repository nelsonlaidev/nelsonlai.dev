import { createCn } from 'cn/config'

// Register Detent scales so, for example, font-heading overrides a weight without removing font-mono.
export const cn = createCn({
  extend: {
    theme: {
      'font-weight': ['book', 'emphasis', 'heading', 'strong'],
      text: ['caption', 'detail', 'compact', 'body', 'control', 'admin-xs', 'admin-sm', 'admin-md', 'admin-lg'],
      tracking: ['control', 'interface', 'label', 'subheading', 'heading', 'display'],
      leading: ['display', 'heading', 'control', 'compact', 'copy', 'reading'],
      radius: ['control', 'panel', 'dialog'],
      shadow: ['key', 'float', 'modal', 'popup', 'dialog', 'selected', 'locale-menu'],
      ease: ['detent'],
      animate: [
        'enter',
        'exit',
        'menu-enter',
        'menu-exit',
        'menu-shade',
        'menu-dim',
        'like-settle',
        'like-bubble',
        'like-ripple',
        'skeleton-breathe',
        'tree-view-content-down',
        'tree-view-content-up',
      ],
    },
  },
})
