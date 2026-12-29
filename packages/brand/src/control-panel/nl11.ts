import projection from '../projections/nl11.json'

type Point = [number, number]
type Rail = [Point, Point]
type Area = [number, number, number, number]

export const panelModel = projection as {
  size: Point
  axes: [Point, Point]
  dial: [number, number, number]
  screen: Area
  slider: Rail
  switch: Rail
  track: Point
  key: Area
  led: Point
  parts: Record<'slider' | 'switch' | 'key', Area>
}

const {
  size: [width, height],
  dial,
  axes: [[ux, uy], [vx, vy]],
  slider,
  switch: toggle,
  key,
} = panelModel

export const panelVariants = ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const
export const panelSizes = ['xs', 'sm', 'default', 'lg'] as const
export const sizeLabels = ['XS', 'S', 'M', 'L'] as const satisfies {
  length: typeof panelSizes.length
} & readonly string[]
type PanelIndex<T extends readonly string[]> =
  Exclude<keyof T, keyof (readonly string[])> extends `${infer Index extends number}` ? Index : never
export type PanelSettings = {
  variant: PanelIndex<typeof panelVariants>
  size: PanelIndex<typeof panelSizes>
  icon: boolean
}
export type PanelState = PanelSettings & { phase: 'idle' | 'busy' | 'done' }
export type PanelControls = {
  set: (next: Partial<PanelSettings>) => void
  reset: () => void
  test: () => void
  destroy: () => void
}

export type PanelLabels = {
  slider: string
  key: string
  dial: string
  switch: string
  styles: readonly [string, string, string, string, string, string]
}

export const initialPanel: PanelState = { variant: 0, size: 2, icon: true, phase: 'idle' }

function matrix([x, y]: [number, number, ...number[]]) {
  return `matrix(${ux / 100},${uy / 100},${vx / 100},${vy / 100},${x},${y})`
}

export const panelTransforms = {
  screen: matrix(panelModel.screen),
  dial: matrix(dial),
  track: matrix(panelModel.track),
}

// Rotate each hit target with the camera instead of stretching the artwork.
function position([x, y]: [number, number, ...number[]], w: number, h: number) {
  return {
    left: `${(100 * x) / width}%`,
    top: `${(100 * y) / height}%`,
    width: `${(100 * w) / width}%`,
    height: `${(100 * h) / height}%`,
    '--tilt': `${Math.atan2(uy, ux)}rad`,
  }
}

function midpoint([a, b]: Rail): Point {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
}

function length([a, b]: Rail) {
  return Math.hypot(b[0] - a[0], b[1] - a[1])
}

export const panelAreas = {
  dial: position(dial, dial[2] * ux * 2.45, dial[2] * vy * 2.48),
  slider: position(midpoint(slider), length(slider) + ux * 0.86, vy * 1.28),
  switch: position(midpoint(toggle), length(toggle) + ux * 0.97, vy * 1.15),
  key: position(key, key[2] * ux, key[3] * vy * 1.17),
}

export type PanelOptions = {
  initial?: PanelSettings
  onChange: (state: PanelState) => void
}

export function mountNL11(host: HTMLElement, options: PanelOptions): PanelControls {
  const { initial, onChange } = options
  const events = new AbortController()
  const { signal } = events

  const rotary = host.querySelector<HTMLInputElement>('[data-hw="dial"]')
  const fader = host.querySelector<HTMLInputElement>('[data-hw="slider"]')
  const iconSwitch = host.querySelector<HTMLButtonElement>('[data-hw="switch"]')
  const play = host.querySelector<HTMLButtonElement>('[data-hw="key"]')

  if (!rotary || !fader || !iconSwitch || !play) throw new Error('Missing NL–11 controls')

  const state: PanelState = { ...initialPanel, ...initial }
  let timer: ReturnType<typeof setTimeout> | undefined

  const draw = () => {
    rotary.value = String(state.variant)
    fader.value = String(state.size)
    onChange({ ...state })
  }

  function set(next: Partial<PanelSettings>) {
    clearTimeout(timer)
    Object.assign(state, next, { phase: 'idle' })
    draw()
  }

  function test() {
    if (state.phase !== 'idle') return

    state.phase = 'busy'
    draw()
    timer = setTimeout(() => {
      state.phase = 'done'
      draw()
      timer = setTimeout(() => {
        state.phase = 'idle'
        draw()
      }, 1050)
    }, 530)
  }

  // Native ranges handle keyboards. Pointer drags follow the projected rail.
  function range(node: HTMLInputElement, name: 'variant' | 'size') {
    const isDial = node === rotary
    let pointer: number | null = null
    let axis: 'x' | 'y' | undefined
    let x: number, y: number, start: number, moved: boolean

    function update(value: number) {
      const index = Math.min(Number(node.max), Math.max(0, Math.round(value)))
      if (state[name] !== index) set({ [name]: index })
    }

    function drag(event: PointerEvent) {
      if (event.pointerId !== pointer) return

      const rect = host.getBoundingClientRect()
      const dx = ((event.clientX - x) * width) / rect.width
      const dy = ((event.clientY - y) * height) / rect.height
      if (Math.hypot(event.clientX - x, event.clientY - y) > 3) moved = true

      if (isDial) {
        if (moved) {
          axis ??= Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
          update(start + (axis === 'x' ? dx : -dy) / 80)
        }
        return
      }

      const horizontal = ((event.clientX - rect.left) * width) / rect.width - slider[0][0]
      const vertical = ((event.clientY - rect.top) * height) / rect.height - slider[0][1]
      const offset = horizontal * (slider[1][0] - slider[0][0]) + vertical * (slider[1][1] - slider[0][1])
      update(((panelSizes.length - 1) * offset) / length(slider) ** 2)
    }

    node.addEventListener(
      'input',
      () => {
        update(node.valueAsNumber)
      },
      { signal },
    )

    // Firefox also seeks the native range on touch, overriding the projected pointer position.
    node.addEventListener(
      'touchstart',
      (event) => {
        event.preventDefault()
      },
      { passive: false, signal },
    )

    node.addEventListener(
      'pointerdown',
      (event) => {
        if (event.button !== 0 || pointer !== null) return

        event.preventDefault()
        node.focus({ preventScroll: true })
        pointer = event.pointerId
        node.setPointerCapture(pointer)
        x = event.clientX
        y = event.clientY
        start = state[name]
        moved = false
        axis = undefined

        drag(event)
      },
      { signal },
    )
    node.addEventListener('pointermove', drag, { signal })
    node.addEventListener(
      'pointerup',
      (event) => {
        if (pointer !== event.pointerId) return

        drag(event)
        if (isDial && !moved) update((start + 1) % panelVariants.length)
        pointer = null
      },
      { signal },
    )

    for (const type of ['pointercancel', 'lostpointercapture'] as const) {
      node.addEventListener(
        type,
        (event) => {
          if (pointer === event.pointerId) pointer = null
        },
        { signal },
      )
    }
  }

  range(rotary, 'variant')
  range(fader, 'size')
  iconSwitch.addEventListener(
    'click',
    () => {
      set({ icon: !state.icon })
    },
    { signal },
  )
  play.addEventListener('click', test, { signal })
  play.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.isPrimary || event.button !== 0) return

      host.dataset.down = ''
    },
    { signal },
  )
  function release() {
    delete host.dataset.down
  }

  for (const type of ['pointerleave', 'pointerup', 'pointercancel', 'blur'] as const) {
    play.addEventListener(type, release, { signal })
  }
  window.addEventListener('blur', release, { signal })

  draw()

  return {
    set,
    test,
    reset() {
      set(initialPanel)
    },
    destroy() {
      clearTimeout(timer)
      events.abort()
      delete host.dataset.down
    },
  }
}
