import { useEffect, useRef, useState } from 'react'

// Native fullscreen is controlled by the player or the browser. When it is denied,
// expand the same content in the document and keep the exit button reachable.
export function useFullscreenFallback(containerRef: React.RefObject<HTMLDivElement | null>) {
  const [expanded, setExpanded] = useState(false)
  const fullscreenButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!expanded || !container) return

    try {
      if (typeof container.showPopover === 'function') container.showPopover()
      else container.removeAttribute('popover')
    } catch {
      // A closed popover hides its content. Let the fixed layout fill the viewport instead.
      container.removeAttribute('popover')
    }

    fullscreenButtonRef.current?.focus({ preventScroll: true })
  }, [containerRef, expanded])

  const popoverProps: Pick<React.ComponentProps<'div'>, 'popover' | 'onToggle'> = {
    popover: expanded ? 'auto' : undefined,
    onToggle(event) {
      if (event.newState === 'closed') setExpanded(false)
    },
  }

  return { expanded, setExpanded, fullscreenButtonRef, popoverProps }
}
