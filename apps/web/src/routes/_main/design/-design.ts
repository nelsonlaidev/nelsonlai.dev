import { useEffect, useRef, useState } from 'react'

export const componentRow =
  'grid grid-cols-[29%_1fr] items-start gap-4 border-t py-[1.65rem] max-[971px]:grid-cols-1 [&_h3]:text-[1.12rem]/[2] [&_h3]:font-[560]'

export const segment =
  'grid place-items-center h-8 min-w-9 rounded-[7px] px-[.6rem] text-[.91rem] font-[520] text-muted-foreground aria-pressed:bg-popover aria-pressed:text-foreground aria-pressed:shadow-[0_1px_4px_#00000016,0_0_0_1px_var(--rim)]'

export function useDesignTokens(tokens: Record<string, string>, dark: boolean) {
  const pageRef = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Record<string, string>>({})

  useEffect(() => {
    function readTokens() {
      const style = getComputedStyle(pageRef.current ?? document.documentElement)
      const entries = Object.entries(tokens).map(([key, variable]): [string, string] => {
        const value = style.getPropertyValue(`--${variable}`).trim().replaceAll(/,\s*/g, ',')

        // The build can shorten 155ms to .155s. Web Animations expects milliseconds.
        if (/^[\d.]+s$/.test(value)) return [key, `${Math.round(Number.parseFloat(value) * 1000)}ms`]

        // Keep exported edges responsive to both palette variables.
        if (key === 'edge') {
          return [
            key,
            value
              .replace(style.getPropertyValue('--foreground').trim(), 'var(--ink)')
              .replace(style.getPropertyValue('--background').trim(), 'var(--bg)'),
          ]
        }

        return [key, value]
      })

      setValues(Object.fromEntries(entries))
    }

    const frame = requestAnimationFrame(readTokens)

    return () => {
      cancelAnimationFrame(frame)
    }
  }, [tokens, dark])

  return { pageRef, values }
}

export function useDesignNavigation(sections: readonly string[], offset: number) {
  const navRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(sections[0])

  useEffect(() => {
    function current() {
      const limit = (navRef.current?.getBoundingClientRect().bottom ?? 0) + offset
      const bottom = globalThis.scrollY + globalThis.innerHeight >= document.documentElement.scrollHeight - 3
      let next = sections[0]

      for (const id of sections) {
        const top = document.querySelector(`#${id}`)?.getBoundingClientRect().top ?? Infinity
        if (top <= limit) next = id
      }

      setActive(bottom ? sections.at(-1) : next)
    }

    // Land directly on a shared section. Let history restore its own scroll position.
    const frame = requestAnimationFrame(() => {
      const id = globalThis.location.hash.slice(1)
      const navigation = performance.getEntriesByType('navigation')[0]

      if (
        sections.includes(id) &&
        navigation instanceof PerformanceNavigationTiming &&
        navigation.type === 'navigate'
      ) {
        document.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'instant' })
      }

      current()
    })
    const controller = new AbortController()
    const { signal } = controller

    globalThis.addEventListener('scroll', current, { passive: true, signal })
    globalThis.addEventListener('hashchange', current, { signal })
    globalThis.addEventListener('resize', current, { signal })

    return () => {
      cancelAnimationFrame(frame)
      controller.abort()
    }
  }, [sections, offset])

  useEffect(() => {
    const nav = navRef.current
    const selected = nav?.querySelector<HTMLElement>('[aria-current]')
    if (nav && selected && nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft = selected.offsetLeft - (nav.clientWidth - selected.offsetWidth) / 2
    }
  }, [active])

  return { navRef, active }
}
