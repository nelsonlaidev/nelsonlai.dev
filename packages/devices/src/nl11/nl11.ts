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

export function sliderIndex(rect: DOMRect, x: number, y: number) {
  const horizontal = ((x - rect.left) * width) / rect.width - slider[0][0]
  const vertical = ((y - rect.top) * height) / rect.height - slider[0][1]
  const offset = horizontal * (slider[1][0] - slider[0][0]) + vertical * (slider[1][1] - slider[0][1])
  return ((panelSizes.length - 1) * offset) / length(slider) ** 2
}
