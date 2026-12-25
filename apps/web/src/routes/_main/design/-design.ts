import { css } from '@detent/ui/css'
import { useEffect, useRef, useState } from 'react'

export const componentRow = css({
  display: 'grid',
  gap: '4',
  alignItems: 'flex-start',
  gridTemplateColumns: '29% 1fr',
  borderTopWidth: '1px',
  paddingBlock: '[1.65rem]',
  '@media (width < 971px)': { gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
  '& h3': { fontSize: '[1.12rem]', fontWeight: '[560]', lineHeight: 'loose' },
})

export const segment = css.raw({
  display: 'grid',
  borderRadius: '[7px]',
  minWidth: '9',
  height: '8',
  paddingInline: '[.6rem]',
  color: 'muted-foreground',
  fontSize: '[.91rem]',
  fontWeight: '[520]',
  placeItems: 'center',
  _pressed: {
    color: 'foreground',
    backgroundColor: 'popover',
    boxShadow: '[0 1px 4px #00000016, 0 0 0 1px {colors.rim}]',
  },
})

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
              .replace(style.getPropertyValue('--detent-colors-foreground').trim(), 'var(--ink)')
              .replace(style.getPropertyValue('--detent-colors-background').trim(), 'var(--bg)'),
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
