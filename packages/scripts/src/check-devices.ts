import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { devices } from '@nelsonlaidev/devices'
import { projectionMatrix } from '@nelsonlaidev/devices/projection'
import sharp from 'sharp'

import manifest from '../../devices/src/manifest.json' with { type: 'json' }
import { deviceImage } from './device-image.ts'

type DeviceVariant = {
  image: string
  size: number[]
  thumbnail?: string
  projection?: string
  pressed?: string
  parts?: Record<string, string>
}

const deviceDir = path.resolve(import.meta.dirname, '../../devices/src')
const projections = path.join(deviceDir, 'projections')
const directories: Record<string, 'email' | 'nl11' | 'nl12'> = { nl10: 'email', nl11: 'nl11', nl12: 'nl12' }
const unreferencedProjections = new Set(readdirSync(projections).filter((file) => file.endsWith('.json')))
const checkedLayouts = new Map<string, Record<string, unknown>>()
const problems: string[] = []
const imageChecks: Array<Promise<void>> = []

function checkGroup(name: string, value: unknown): value is Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length > 0) return true
  problems.push(`${name}: expected a nonempty object`)
  return false
}

function checkTuple(name: string, value: unknown, length: number): value is number[] {
  if (Array.isArray(value) && value.length === length && value.every((n) => Number.isFinite(n))) return true
  problems.push(`${name}: expected ${length} finite numbers`)
  return false
}

function checkPoints(name: string, value: unknown, count?: number): value is Array<[number, number]> {
  if (!Array.isArray(value) || (count === undefined ? value.length < 3 : value.length !== count)) {
    problems.push(`${name}: expected ${count ?? 'at least 3'} points`)
    return false
  }
  return value.every((point, index) => checkTuple(`${name}[${index}]`, point, 2))
}

function checkMatrix(name: string, [a = 0, b = 0, c = 0, d = 0]: readonly number[]) {
  const determinant = a * d - b * c
  if (!Number.isFinite(determinant) || determinant === 0) problems.push(`${name}: degenerate projection`)
}

function checkCorners(name: string, value: unknown, count: number) {
  if (!checkPoints(name, value, count)) return
  // NL–01 lists corners clockwise. The other devices list both adjacent corners before the opposite one.
  const [origin, right, third, fourth] = value
  if (!origin || !right || !third) return
  const clockwise = name.startsWith('nl01.') && fourth
  const bottom = clockwise ? fourth : third
  const opposite = clockwise ? third : fourth
  checkMatrix(name, projectionMatrix([origin, right, bottom]))
  // Render coordinates are rounded to three decimal places.
  if (
    opposite &&
    origin.some((n, i) => Math.abs(n + (opposite[i] ?? 0) - (right[i] ?? 0) - (bottom[i] ?? 0)) > 0.0021)
  ) {
    problems.push(`${name}: inconsistent fourth corner`)
  }
}

function checkSize(name: string, value: unknown): value is [number, number] {
  if (!checkTuple(name, value, 2)) return false
  if (value.every((n) => n > 0)) return true
  problems.push(`${name}: expected positive dimensions`)
  return false
}

function checkRect(name: string, value: unknown, limit: number): value is [number, number, number, number] {
  if (!checkTuple(name, value, 4)) return false
  const [x = 0, y = 0, width = 0, height = 0] = value
  if (x >= 0 && y >= 0 && width > 0 && height > 0 && x + width <= limit && y + height <= limit) return true
  problems.push(`${name}: expected a nonempty rectangle within 0–${limit}`)
  return false
}

function checkKnob(name: string, knob: Record<string, unknown>) {
  if (!Number.isFinite(knob.sweep)) problems.push(`${name}.sweep: expected a finite angle`)

  const { needle } = knob
  if (!checkGroup(`${name}.needle`, needle)) return

  checkSize(`${name}.needle`, [needle.width, needle.height])
  for (const field of ['x', 'y', 'rx']) {
    if (!Number.isFinite(needle[field])) problems.push(`${name}.needle.${field}: expected a finite number`)
  }
}

function checkInstrument(data: Record<string, unknown>) {
  if (typeof data.feather !== 'number' || !Number.isFinite(data.feather) || data.feather < 0) {
    problems.push('nl01.feather: expected a nonnegative blur radius')
  }

  const buttons = ['prev', 'next', 'play']
  const groups = { controls: [...buttons, 'screen', 'knob', 'etch', 'grille'], masks: buttons }

  for (const [group, keys] of Object.entries(groups)) {
    const parts = data[group]
    if (!checkGroup(`nl01.${group}`, parts)) continue

    for (const key of keys) {
      const part = parts[key]
      const name = `nl01.${group}.${key}`
      if (!checkGroup(name, part)) continue

      checkTuple(`${name}.center`, part.center, 2)
      checkSize(`${name}.size`, part.size)
      checkCorners(`${name}.corners`, part.corners, 4)
      if (checkTuple(`${name}.matrix`, part.matrix, 4)) checkMatrix(`${name}.matrix`, part.matrix)

      const needsRadius = group === 'masks' || key === 'knob'
      if (needsRadius && (typeof part.radius !== 'number' || !Number.isFinite(part.radius) || part.radius <= 0)) {
        problems.push(`${name}.radius: expected a positive radius`)
      }
      if (key === 'knob') checkKnob(name, part)
    }
  }
}

function checkDesk(value: unknown) {
  if (!checkGroup('nl06.devices', value)) return

  for (const [key, item] of Object.entries(value)) {
    const name = `nl06.devices.${key}`
    if (!checkGroup(name, item)) continue
    checkTuple(`${name}.pin`, item.pin, 2)
    if (!checkPoints(`${name}.shape`, item.shape)) continue

    // The shoelace sum is twice the signed area. Either winding is valid.
    const points = item.shape
    let twiceArea = 0
    for (const [index, [x, y]] of points.entries()) {
      const next = points[(index + 1) % points.length]
      if (next) twiceArea += x * next[1] - y * next[0]
    }
    if (!Number.isFinite(twiceArea) || twiceArea === 0) problems.push(`${name}.shape: degenerate polygon`)
  }
}

async function checkImage(src: string, size?: readonly number[]) {
  const file =
    src === '/mark.svg' ? path.resolve(import.meta.dirname, '../../ui/src/mark.svg') : path.join(deviceDir, src)
  try {
    const { width, height } = await sharp(file).metadata()
    if (!size) return
    if (width !== size[0] || height !== size[1]) {
      problems.push(`${src}: expected ${size.join(' × ')}, received ${width} × ${height}`)
    }
  } catch {
    problems.push(`${src}: missing or unreadable image`)
  }
}

function checkPanel(data: Record<string, unknown>) {
  if (checkPoints('nl11.axes', data.axes, 2)) checkMatrix('nl11.axes', data.axes.flat())

  for (const key of ['slider', 'switch']) {
    const rail = data[key]
    if (!checkPoints(`nl11.${key}`, rail, 2)) continue
    const [start, end] = rail
    if (start && end && start[0] === end[0] && start[1] === end[1]) {
      problems.push(`nl11.${key}: rail has zero length`)
    }
  }

  checkTuple('nl11.track', data.track, 2)
  checkTuple('nl11.led', data.led, 2)
  for (const key of ['screen', 'key', 'dial']) {
    const part = data[key]
    if (checkTuple(`nl11.${key}`, part, key === 'dial' ? 3 : 4) && part.slice(2).some((n) => n <= 0)) {
      problems.push(`nl11.${key}: expected positive dimensions`)
    }
  }
}

function checkReceiver(data: Record<string, unknown>) {
  for (const key of ['screen', 'dial', 'counter', 'key']) {
    const points = data[key]
    if (!checkPoints(`nl08.${key}`, points, 3)) continue
    const matrix = projectionMatrix(points)
    checkMatrix(`nl08.${key}`, matrix)
    if (points.flat().some((n) => n < 0 || n > 1) || matrix[0] <= 0 || matrix[3] <= 0) {
      problems.push(`nl08.${key}: expected normalized corners with positive width and height`)
    }
  }
}

function checkProjection(id: string, file: string) {
  // Multiple variants can share one layout. Check its controls once and compare every variant's size.
  const cached = checkedLayouts.get(file)
  if (cached) return cached
  if (!unreferencedProjections.delete(file)) {
    problems.push(`${id}: missing projection ${file}`)
    return
  }

  let data: unknown
  try {
    data = JSON.parse(readFileSync(path.join(projections, file), 'utf-8'))
  } catch (error) {
    problems.push(`${file}: ${String(error)}`)
    return
  }
  if (!checkGroup(file, data)) return

  checkedLayouts.set(file, data)
  const name = path.basename(file, '.json')
  switch (id) {
    case 'nl01': {
      checkInstrument(data)
      break
    }
    case 'nl02': {
      checkCorners('nl02.label', data.label, 3)
      checkTuple('nl02.travel', data.travel, 2)
      break
    }
    case 'nl03': {
      for (const key of ['screen', 'prev', 'next']) checkCorners(`${name}.${key}`, data[key], 4)
      break
    }
    case 'nl04': {
      for (const key of ['screen', 'dial', 'key0', 'key1', 'key2', 'key3']) checkCorners(`${name}.${key}`, data[key], 4)
      break
    }
    case 'nl05': {
      for (const key of ['gate', 'counter', 'track', 'lever']) checkCorners(`${name}.${key}`, data[key], 4)
      if (!Number.isFinite(data.travel)) problems.push('nl05.travel: expected a finite number')
      break
    }
    case 'nl06': {
      checkDesk(data.devices)
      break
    }
    case 'nl08': {
      checkReceiver(data)
      break
    }
    case 'nl09': {
      for (const key of ['screen', 'dial', 'line', 'bar']) checkRect(`${name}.${key}`, data[key], 100)
      break
    }
    case 'nl12': {
      for (const key of ['screen', 'previous', 'next']) {
        const rect = data[key]
        if (!checkGroup(`${name}.${key}`, rect)) continue
        const bounds = ['left', 'top', 'width', 'height'].map((field) => {
          const value = rect[field]
          return typeof value === 'string' && /^\d+(?:\.\d+)?%$/u.test(value) ? Number.parseFloat(value) : Number.NaN
        })
        checkRect(`${name}.${key}`, bounds, 100)
      }
      break
    }
    case 'nl11': {
      checkPanel(data)
      break
    }
  }
  return data
}

function checkPartImages(id: string, variant: DeviceVariant, parts: unknown) {
  if (id === 'nl11') {
    for (const key of ['slider', 'switch', 'key']) {
      if (!Object.hasOwn(variant.parts ?? {}, key)) problems.push(`nl11.parts.${key}: missing panel part`)
    }
  }
  if (variant.parts === undefined && parts === undefined) return
  if (!checkGroup(`${id}.parts`, parts) || !checkGroup(`${variant.image} parts`, variant.parts)) return

  for (const key of Object.keys(parts)) {
    if (!Object.hasOwn(variant.parts, key)) problems.push(`${id}.parts.${key}: missing image in manifest`)
  }

  for (const [key, file] of Object.entries(variant.parts)) {
    if (id === 'nl11' && !file.endsWith('.webp')) problems.push(`${file}: panel parts must be WebP`)
    const rect = parts[key]
    const name = `${id}.parts.${key}`
    if (!checkTuple(name, rect, 4)) continue

    const size = rect.slice(2)
    if (checkSize(name, size)) imageChecks.push(checkImage(deviceImage(file, directories[id]), size))
  }
}

function checkVariant(id: string, variant: DeviceVariant, cameraSize?: number[]) {
  const { image, size, thumbnail, projection, pressed } = variant
  if (!checkSize(image, size)) return

  if (thumbnail !== undefined) {
    const longest = Math.max(...size)
    const thumbnailSize = size.map((side) => Math.round((160 * side) / longest))
    imageChecks.push(checkImage(deviceImage(thumbnail, 'navigation'), thumbnailSize))
  }

  if (id === 'nl11' && !image.endsWith('.webp')) problems.push(`${image}: panel artwork must be WebP`)
  imageChecks.push(checkImage(deviceImage(image, directories[id]), size))

  const layout = projection === undefined ? undefined : checkProjection(id, projection)

  // NL–09 and NL–12 use percentages. NL–11 uses camera coordinates before resizing the body.
  if (layout && id !== 'nl09' && id !== 'nl12' && checkSize(`${image} projection`, layout.size)) {
    const expected = cameraSize ?? size
    if (layout.size[0] !== expected[0] || layout.size[1] !== expected[1]) {
      problems.push(`${image}: expected projection ${expected.join(' × ')}, received ${layout.size.join(' × ')}`)
    }
  }

  if (pressed !== undefined) {
    let pressedSize = size
    if (id === 'nl08') {
      // Only the receiver crops the pressed image to the button.
      if (!checkRect('nl08.pressed', layout?.pressed, 1)) return
      const [width, height] = size
      pressedSize = [Math.round(width * layout.pressed[2]), Math.round(height * layout.pressed[3])]
    }
    imageChecks.push(checkImage(deviceImage(pressed), pressedSize))
  }

  checkPartImages(id, variant, layout?.parts)
}

for (const [id, device] of Object.entries(manifest)) {
  if (!/^nl\d{2}$/.test(id) || device.code !== `NL–${id.slice(2)}`) problems.push(`${id}: invalid code ${device.code}`)
  if (!('variants' in device)) {
    if (device.renderer !== 'ui') problems.push(`${id}: expected variants`)
    continue
  }

  const cameraSize = 'cameraSize' in device ? device.cameraSize : undefined
  if (cameraSize !== undefined && !checkSize(`${id}.cameraSize`, cameraSize)) continue

  const variants: DeviceVariant[] = Object.values(device.variants)
  if ('slides' in device) variants.push(...Object.values(device.slides))

  for (const variant of variants) checkVariant(id, variant, cameraSize)
}

imageChecks.push(checkImage(devices.nl07.src))
for (const id of ['nl02', 'nl03', 'nl04'] as const) {
  imageChecks.push(checkImage(`/images/navigation/${id}.svg`, devices[id].size))
}

await Promise.all(imageChecks)
for (const file of unreferencedProjections) problems.push(`${file}: unexpected projection`)

if (problems.length > 0) {
  console.error('Device validation failed\n%s', problems.toSorted().join('\n'))
  process.exitCode = 1
} else {
  console.log(
    'Checked %d devices, %d projections and %d images.',
    Object.keys(manifest).length,
    checkedLayouts.size,
    imageChecks.length,
  )
}
