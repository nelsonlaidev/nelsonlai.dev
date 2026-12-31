import { useEffect, useState } from 'react'

type Effect = [
  selector: string,
  frames: Keyframe[],
  duration: number,
  delay?: number,
  easing?: string,
  stagger?: number,
]

const effects = {
  instrument: [
    [
      'canvas',
      [
        { opacity: 0, filter: 'brightness(.45)' },
        { opacity: 1, filter: 'brightness(1.3)', offset: 0.52 },
        { opacity: 1, filter: 'brightness(1)' },
      ],
      390,
    ],
    ['[data-needle]', [{ opacity: 0.4 }, { opacity: 1 }], 340],
  ],
  cartridge: [
    [
      '[data-post-cartridge] > img:last-child',
      [{ translate: '0 0' }, { translate: 'var(--travel-x) var(--travel-y)' }, { translate: '0 0' }],
      175,
      370,
    ],
  ],
  visitors: [
    ['[data-lit]', [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], 245, 45, 'steps(11,end)', 26],
    ['[data-ticker]', [{ opacity: 0 }, { opacity: 1 }], 170, 410],
  ],
  album: [
    [
      '[data-slide]',
      [
        { opacity: 0.12, filter: 'sepia(.88) brightness(2.5) contrast(.35)' },
        { opacity: 0.94, filter: 'sepia(.43) brightness(1.25) contrast(.84)', offset: 0.52 },
        { opacity: 1, filter: 'none' },
      ],
      860,
    ],
  ],
  desk: [
    [
      'img',
      [{ filter: 'brightness(.35) saturate(.45)' }, { filter: 'brightness(1.06) saturate(1.04)', offset: 0.72 }, {}],
      760,
    ],
    [
      '[data-pin] span',
      [
        { opacity: 0, scale: '.3' },
        { opacity: 1, scale: '1' },
      ],
      180,
      320,
      'cubic-bezier(.21,1.35,.4,1)',
      30,
    ],
  ],
  history: [
    ['[data-part=plot] svg', [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 -1% 0 0)' }], 720, 70],
    ['[data-part=cursor]', [{ opacity: 0 }, { opacity: 1 }], 140, 620],
  ],
  pass: [
    [
      '[data-pass-card]',
      [
        { translate: '0 -17%', rotate: '3deg', opacity: 0.15 },
        { translate: '0 1.2%', rotate: '-.6deg', opacity: 1, offset: 0.78 },
        { translate: '0 0', rotate: '0deg', opacity: 1 },
      ],
      490,
    ],
    ['[data-pass-avatar]', [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], 310, 230, 'steps(11,end)'],
    ['[data-pass-serial]', [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 255, 330],
  ],
  receiver: [
    [
      'canvas',
      [
        { clipPath: 'inset(50% 49% round 50%)', filter: 'brightness(1.9)' },
        { clipPath: 'inset(49% 5% round 40%)', filter: 'brightness(1.7)', offset: 0.2 },
        { clipPath: 'inset(2% 0 round 9%)', filter: 'brightness(1.22)', offset: 0.62 },
        { clipPath: 'inset(0 round 0)', filter: 'brightness(1)' },
      ],
      540,
    ],
    ['[data-counter]', [{ opacity: 0 }, { opacity: 1 }], 200, 240],
  ],
} satisfies Record<string, Effect[]>

export function useDeviceEntry(ref: React.RefObject<HTMLElement | null>, device: keyof typeof effects, ready = true) {
  const [intro, setIntro] = useState<'idle' | 'clock' | 'complete'>('idle')

  useEffect(() => {
    const root = ref.current
    if (!root || !ready || typeof root.animate !== 'function' || typeof IntersectionObserver === 'undefined') return

    const motion = globalThis.matchMedia('(prefers-reduced-motion: reduce)')
    const frames: Effect[] = effects[device]
    let observer: IntersectionObserver | undefined
    let animations: Animation[] = []
    let timeout: ReturnType<typeof globalThis.setTimeout> | undefined
    let disposed = false
    let pending = false

    function cancel() {
      observer?.disconnect()
      globalThis.clearTimeout(timeout)
      if (!disposed && device === 'instrument' && animations.length > 0) setIntro('complete')
      for (const animation of animations) animation.cancel()
      animations = []
    }

    function enter() {
      cancel()
      pending = document.hidden
      if (!root || pending || motion.matches) return

      // Hold the first frame until the visible device artwork has decoded.
      const current = animations
      for (const [
        selector,
        keyframes,
        duration,
        delay = 0,
        easing = 'cubic-bezier(.22,.68,.3,1)',
        stagger = 0,
      ] of frames) {
        root.querySelectorAll(selector).forEach((node, index) => {
          const animation = node.animate(keyframes, {
            duration,
            delay: delay + stagger * index,
            easing,
            fill: 'backwards',
          })
          animation.pause()
          current.push(animation)
        })
      }

      async function play() {
        if (current !== animations || document.hidden || motion.matches) return
        for (const animation of current) animation.play()

        // NL–01 starts the clock with the backlight, after the hardware is visible.
        if (device === 'instrument') {
          setIntro('clock')
          timeout = globalThis.setTimeout(() => {
            cancel()
            setIntro('complete')
          }, 880)
          return
        }

        await Promise.allSettled(current.map(async (effect) => effect.finished))
        if (current === animations) cancel()
      }

      async function waitForArtwork(image: HTMLImageElement) {
        const fallback = new Promise<void>((resolve) => {
          timeout = globalThis.setTimeout(resolve, 1300)
        })
        try {
          await Promise.race([image.decode(), fallback])
        } catch {
          // An image error must not block working controls.
        }
        if (current === animations) globalThis.clearTimeout(timeout)
        await play()
      }

      observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting || current !== animations) return
        observer?.disconnect()
        const image =
          root.querySelector<HTMLImageElement>(
            'img[data-visible=true], [data-theme=dark] img[data-hardware]:last-of-type',
          ) ?? root.querySelector('img')
        if (image && !image.complete) void waitForArtwork(image)
        else void play()
      })
      observer.observe(root)
    }

    const events = new AbortController()
    const { signal } = events
    for (const event of ['pointerdown', 'keydown', 'pagehide']) {
      globalThis.addEventListener(event, cancel, { capture: true, signal })
    }

    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) cancel()
        else if (pending) enter()
      },
      { signal },
    )
    globalThis.addEventListener(
      'pageshow',
      (event) => {
        if (event.persisted) enter()
      },
      { signal },
    )
    motion.addEventListener('change', cancel, { signal })
    enter()

    return () => {
      disposed = true
      events.abort()
      cancel()
    }
  }, [device, ref, ready])

  return intro
}
