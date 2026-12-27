import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { devices } from '@nelsonlaidev/brand/devices'
import { projectionMatrix } from '@nelsonlaidev/brand/projection'
import sharp from 'sharp'

const brand = path.resolve(import.meta.dirname, '../../brand/src')
const publicDir = path.resolve(import.meta.dirname, '../../../apps/web/public')
const projections = path.join(brand, 'projections')
const files = new Set(readdirSync(projections).filter((file) => file.endsWith('.json')))
const projectionCount = files.size
const problems: string[] = []
const images: Array<Promise<void>> = []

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
  if (checkPoints(name, value, count)) checkMatrix(name, projectionMatrix(value))
}

function checkSize(name: string, value: unknown): value is [number, number] {
  if (!checkTuple(name, value, 2)) return false
  if (value.every((n) => n > 0)) return true
  problems.push(`${name}: expected positive dimensions`)
  return false
}

function checkRect(name: string, value: unknown, limit: number): value is [number, number, number, number] {
  if (!checkTuple(name, value, 4)) return false
  const [x = 0, y = 0, w = 0, h = 0] = value
  if (x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= limit && y + h <= limit) return true
  problems.push(`${name}: expected a nonempty rectangle within 0–${limit}`)
  return false
}

function checkInstrument(data: Record<string, unknown>) {
  if (typeof data.feather !== 'number' || !Number.isFinite(data.feather) || data.feather < 0) {
    problems.push('nl01.feather: expected a nonnegative blur radius')
  }

  for (const group of ['controls', 'masks']) {
    const parts = data[group]
    if (!checkGroup(`nl01.${group}`, parts)) continue

    const keys = ['prev', 'next', 'play']
    if (group === 'controls') keys.push('screen', 'knob', 'etch', 'grille')

    for (const key of keys) {
      const part = parts[key]
      const name = `nl01.${group}.${key}`
      if (!checkGroup(name, part)) continue

      checkTuple(`${name}.center`, part.center, 2)
      checkSize(`${name}.size`, part.size)
      checkCorners(`${name}.corners`, part.corners, 4)
      if (checkTuple(`${name}.matrix`, part.matrix, 4)) checkMatrix(`${name}.matrix`, part.matrix)

      if (group !== 'masks' && key !== 'knob') continue
      if (typeof part.radius !== 'number' || !Number.isFinite(part.radius) || part.radius <= 0) {
        problems.push(`${name}.radius: expected a positive radius`)
      }
      if (key !== 'knob') continue
      if (!Number.isFinite(part.sweep)) problems.push(`${name}.sweep: expected a finite angle`)
      if (checkGroup(`${name}.needle`, part.needle)) {
        const { width, height } = part.needle
        checkSize(`${name}.needle`, [width, height])
        for (const field of ['x', 'y', 'rx']) {
          if (!Number.isFinite(part.needle[field])) problems.push(`${name}.needle.${field}: expected a finite number`)
        }
      }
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

    const points = item.shape
    let area = 0
    for (const [i, [x, y]] of points.entries()) {
      const next = points[(i + 1) % points.length]
      if (next) area += x * next[1] - y * next[0]
    }
    if (!Number.isFinite(area) || area === 0) problems.push(`${name}.shape: degenerate polygon`)
  }
}

async function checkImage(src: string, size?: readonly number[], scaled = false) {
  const base = src === '/mark.svg' || src.startsWith('/control-panel/') ? brand : publicDir
  try {
    const { width, height } = await sharp(path.join(base, src)).metadata()
    if (!size) return
    const [w = 0, h = 0] = size
    // Thumbnails and the panel body are resized to a whole number of pixels.
    const expectedWidth = scaled ? width : w
    const expectedHeight = scaled ? Math.round((width * h) / w) : h
    if (width !== expectedWidth || height !== expectedHeight) {
      problems.push(`${src}: expected ${expectedWidth} × ${expectedHeight}, received ${width} × ${height}`)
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

  if (!checkGroup('nl11.parts', data.parts)) return
  for (const key of ['key', 'slider', 'switch']) {
    const part = data.parts[key]
    const name = `nl11.parts.${key}`
    if (!checkTuple(name, part, 4)) continue
    const size = part.slice(2)
    if (checkSize(name, size)) images.push(checkImage(`/control-panel/nl11-${key}.webp`, size))
  }
}

function checkReceiver(data: Record<string, unknown>, size?: [number, number]) {
  for (const key of ['screen', 'dial', 'counter', 'key']) {
    const points = data[key]
    if (!checkPoints(`nl08.${key}`, points, 3)) continue
    const matrix = projectionMatrix(points)
    checkMatrix(`nl08.${key}`, matrix)
    if (points.flat().some((n) => n < 0 || n > 1) || matrix[0] <= 0 || matrix[3] <= 0) {
      problems.push(`nl08.${key}: expected normalized corners with positive width and height`)
    }
  }

  // Only the pressed key is cropped from the full-size plate.
  const rect = data.pressed
  const crop =
    checkRect('nl08.pressed', rect, 1) && size
      ? [Math.round(size[0] * rect[2]), Math.round(size[1] * rect[3])]
      : undefined
  images.push(checkImage(devices.nl08.pressed, crop))
}

function checkProjection(id: string, compact = false) {
  const name = compact ? `${id}-compact` : id
  const file = `${name}.json`
  files.delete(file)

  let data: unknown
  try {
    data = JSON.parse(readFileSync(path.join(projections, file), 'utf-8'))
  } catch (error) {
    problems.push(`${file}: ${String(error)}`)
    return
  }
  if (!checkGroup(file, data)) return

  // NL–09 exports percentages. The pixel dimensions come from AdminTrendChart's picture element.
  if (id === 'nl09') {
    for (const key of ['screen', 'dial', 'line', 'bar']) checkRect(`${name}.${key}`, data[key], 100)
    return compact ? [832, 816] : [1760, 536]
  }

  const size = checkSize(`${name}.size`, data.size) ? data.size : undefined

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
      checkReceiver(data, size)
      break
    }
    case 'nl11': {
      images.push(checkImage('/control-panel/nl11-body.webp', size, true))
      checkPanel(data)
      break
    }
  }
  return size
}

for (const [id, device] of Object.entries(devices)) {
  if (!/^nl\d{2}$/.test(id) || device.code !== `NL–${id.slice(2)}`) problems.push(`${id}: invalid code ${device.code}`)

  const frame = 'size' in device && checkSize(`${id} registry`, device.size) ? device.size : undefined
  const hasProjection = 'size' in device || id === 'nl08' || id === 'nl09' || id === 'nl11'
  const size = hasProjection ? checkProjection(id) : undefined

  if (frame && size && (frame[0] !== size[0] || frame[1] !== size[1])) {
    problems.push(`${id}: registry size ${frame.join(' × ')} differs from projection ${size.join(' × ')}`)
  }

  for (const [key, src] of Object.entries(device)) {
    if (key === 'code' || key === 'size' || typeof src !== 'string') continue
    if (id === 'nl08' && key === 'pressed') continue

    images.push(checkImage(src, key === 'compact' ? checkProjection(id, true) : size))
    if (frame && ['src', 'dark', 'switch', 'lever'].includes(key)) {
      images.push(checkImage(src.replace('/images/devices/', '/images/navigation/thumb-'), frame, true))
    }
  }
}

for (const id of ['nl02', 'nl03', 'nl04'] as const) {
  images.push(checkImage(`/images/navigation/${id}.svg`, devices[id].size))
}
images.push(
  checkImage('/images/devices/slide-desk.webp', [1, 1], true),
  checkImage('/images/navigation/thumb-slide-desk.webp', [1, 1], true),
)

await Promise.all(images)
for (const file of files) problems.push(`${file}: unexpected projection`)

if (problems.length > 0) {
  console.error('Device validation failed\n%s', problems.toSorted().join('\n'))
  process.exitCode = 1
} else {
  console.log(
    'Checked %d devices, %d projections and %d images.',
    Object.keys(devices).length,
    projectionCount,
    images.length,
  )
}
