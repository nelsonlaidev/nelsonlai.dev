import { cn } from '@nelsonlaidev/ui/cn'

export const menuPanelClassName = cn(
  'max-[801px]:data-closed:animate-none!',
  'motion-safe:max-[801px]:data-open:animate-menu-enter!',
  'motion-safe:max-[801px]:data-open:data-closing:pointer-events-none motion-safe:max-[801px]:data-open:data-closing:h-(--exit-height)!',
  'motion-safe:max-[801px]:data-open:data-closing:max-h-none! motion-safe:max-[801px]:data-open:data-closing:animate-menu-exit!',
)

// Base UI inserts a focus guard between the backdrop and the panel.
export const menuOverlayClassName = cn(
  'max-[801px]:has-[~[data-closed]]:animate-none!',
  'motion-safe:max-[801px]:has-[~[data-open]:not([data-closing])]:animate-menu-shade!',
  'motion-safe:max-[801px]:has-[~[data-closing]]:animate-menu-dim!',
)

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
