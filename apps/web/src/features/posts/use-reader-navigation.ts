import type { TOC } from '@nelsonlaidev/mdx'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export function useReaderNavigation(toc: TOC[], pinned: boolean) {
  const [header, setHeader] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => {
    // The public shell can mount in the same commit as the reader after admin navigation.
    // oxlint-disable-next-line @eslint-react/set-state-in-effect
    setHeader(document.querySelector<HTMLElement>('#site-shell > header'))
  }, [])
  const [activeHeadingId, setActiveHeadingId] = useState(toc[0]?.url)
  const [reading, setReading] = useState(false)
  const [toolbarHidden, setToolbarHidden] = useState(false)
  const [percent, setPercent] = useState(0)
  const articleRef = useRef<HTMLElement>(null)
  const pinnedRef = useRef(pinned)
  const pendingHeadingRef = useRef<HTMLElement | null>(null)
  const jumpingRef = useRef(false)

  // Opening a panel or entering focus mode reveals the toolbar until the next scroll.
  if (pinned && toolbarHidden) setToolbarHidden(false)

  useLayoutEffect(() => {
    pinnedRef.current = pinned
  }, [pinned])

  useEffect(() => {
    const body = articleRef.current
    const progress = document.querySelector<HTMLElement>('#reading-progress')
    const title = document.querySelector('#post-head h1')
    const rail = document.querySelector('#reader-rail')
    const mobile = globalThis.matchMedia('(width < 801px)')
    if (!header || !body || !title) return

    const headings = toc.map((item) => document.querySelector<HTMLElement>(`#${CSS.escape(item.url)}`)).filter(Boolean)
    let wasReading = false
    let lastScrollY = scrollY
    let movement = 0
    let frame = 0
    let jumpTimer: ReturnType<typeof setTimeout> | undefined

    function finishJump() {
      jumpingRef.current = false
      clearTimeout(jumpTimer)
    }

    function update() {
      if (!header || !body || !title) return

      const headerHeight = header.clientHeight
      const top = (mobile.matches && rail ? rail : title).getBoundingClientRect().bottom
      const end = body.getBoundingClientRect().bottom
      const isReading = top <= headerHeight && end > headerHeight

      // Count the article as complete when its last line reaches the viewport.
      const readingDistance = Math.max(1, scrollY + end - innerHeight + 24)
      const progressRatio = Math.min(1, Math.max(0, scrollY / readingDistance))
      const value = Math.floor(progressRatio * 100)

      const cutoff = Math.max(headerHeight + 40, innerHeight * 0.24)
      const chapter =
        progressRatio === 1
          ? headings.at(-1)
          : headings.findLast((heading) => heading.getBoundingClientRect().top <= cutoff)

      progress?.style.setProperty('--progress', String(value / 100))
      setPercent(value)
      setReading(isReading)
      setActiveHeadingId(chapter?.id ?? toc[0]?.url)

      if (jumpingRef.current) {
        clearTimeout(jumpTimer)
        jumpTimer = setTimeout(finishJump, 160)
      }

      // Ignore overscroll and accumulate movement only while the direction stays the same.
      const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight))
      const delta = y - lastScrollY
      lastScrollY = y
      movement = movement * delta < 0 ? delta : movement + delta

      const keepVisible =
        pinnedRef.current ||
        jumpingRef.current ||
        header.querySelector(':focus-visible') ||
        document.querySelector('[role=dialog]')

      // Reveal the controls on a slight upward scroll. Hide them only after a sustained downward scroll.
      if (!wasReading || !isReading || keepVisible || movement <= -8) {
        movement = 0
        setToolbarHidden(false)
      } else if (movement >= 84) {
        setToolbarHidden(true)
      }

      wasReading = isReading
    }

    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    const controller = new AbortController()
    const { signal } = controller
    const observer = new ResizeObserver(schedule)
    observer.observe(body)
    if (rail) observer.observe(rail)
    update()

    globalThis.addEventListener('scroll', schedule, { passive: true, signal })
    globalThis.addEventListener('resize', schedule, { signal })
    header.addEventListener('focusin', schedule, { signal })
    globalThis.addEventListener('wheel', finishJump, { passive: true, signal })
    globalThis.addEventListener('touchstart', finishJump, { passive: true, signal })
    globalThis.addEventListener('keydown', finishJump, { signal })

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      clearTimeout(jumpTimer)
      controller.abort()
    }
  }, [header, toc])

  // Keep the toolbar visible from selection until the browser finishes scrolling.
  function queueHeadingJump(heading: HTMLElement) {
    pendingHeadingRef.current = heading
    jumpingRef.current = true
  }

  // Wait for the dialog to release focus and scroll locking before moving the article.
  function completeHeadingJump(open: boolean) {
    const heading = pendingHeadingRef.current
    if (open || !heading) return

    heading.tabIndex = -1
    history.replaceState(history.state, '', `#${encodeURIComponent(heading.id)}`)
    heading.scrollIntoView({ block: 'start', behavior: 'instant' })
    heading.focus({ preventScroll: true })
    pendingHeadingRef.current = null
  }

  return { articleRef, header, activeHeadingId, reading, toolbarHidden, percent, queueHeadingJump, completeHeadingJump }
}
