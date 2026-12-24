import { css } from '@detent/ui/css'

export const menuPanelClassName = css({
  _mobile: { _closed: { animation: '[none]' } },
  _motionSafe: {
    _mobile: {
      _open: {
        animation: 'menu-enter',
        '&[data-closing]': {
          height: 'var(--exit-height)',
          maxHeight: '[none]',
          animation: 'menu-exit',
          pointerEvents: 'none',
        },
      },
    },
  },
})

// Base UI inserts a focus guard between the backdrop and the panel.
export const menuOverlayClassName = css({
  _mobile: { '&:has(~ [data-closed])': { animation: '[none]' } },
  _motionSafe: {
    _mobile: {
      '&:has(~ [data-open]:not([data-closing]))': { animation: 'menu-shade' },
      '&:has(~ [data-closing])': { animation: 'menu-dim' },
    },
  },
})

// Keep the dialog mounted, focused and scroll-locked while the mobile keyboard recedes.
export function dismissMenu(panel: HTMLElement | null, after: () => void) {
  if (panel?.hasAttribute('data-closing')) return

  panel?.style.removeProperty('translate')

  if (!panel || !globalThis.matchMedia('(max-width: 800px) and (prefers-reduced-motion: no-preference)').matches) {
    after()
    return
  }

  const dialog = panel
  const timer = setTimeout(finish, 260)
  dialog.style.setProperty('--exit-height', `${dialog.offsetHeight}px`)
  dialog.dataset.closing = ''
  dialog.addEventListener('animationend', finish)
  dialog.addEventListener('animationcancel', finish)

  function finish(event?: AnimationEvent) {
    if (event && (event.target !== dialog || event.animationName !== 'menu-exit')) return

    clearTimeout(timer)
    dialog.removeEventListener('animationend', finish)
    dialog.removeEventListener('animationcancel', finish)
    delete dialog.dataset.closing
    dialog.style.removeProperty('--exit-height')

    if (dialog.isConnected && dialog.hasAttribute('data-open')) after()
  }
}
