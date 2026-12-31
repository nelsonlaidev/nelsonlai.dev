import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import manifest from '../../devices/src/manifest.json' with { type: 'json' }
import { deviceImage } from './device-image.ts'

const root = path.resolve(import.meta.dirname, '../../..')
const output = path.join(root, 'packages/devices/src/devices.ts')
const mode = process.argv[2]

// The workshop supplies the proposed catalog before it replaces any destination files.
const catalog = mode === '--stdin' ? (JSON.parse(readFileSync(0, 'utf-8')) as typeof manifest) : manifest
const { nl01, nl02, nl03, nl04, nl05, nl06, nl07, nl08, nl09, nl10, nl11, nl12 } = catalog

function navigationArtwork(variant: { image: string; thumbnail: string; size: number[] }) {
  return {
    src: deviceImage(variant.image),
    thumbnail: deviceImage(variant.thumbnail, 'navigation'),
    size: variant.size,
  }
}

// Numeric year keys enumerate in chronological order. Navigation and Open Graph use the first slide.
const slides = Object.entries(nl05.slides).map(([year, slide]) => {
  if (!/^\d{4}$/.test(year)) throw new Error(`Invalid NL–05 slide year: ${year}`)
  return { year: Number(year), ...navigationArtwork(slide) }
})
if (slides.length === 0) throw new Error('NL–05 requires a cover slide')

const devices = {
  nl01: {
    code: nl01.code,
    ...navigationArtwork(nl01.variants.day),
    dark: deviceImage(nl01.variants.night.image),
    darkThumbnail: deviceImage(nl01.variants.night.thumbnail, 'navigation'),
    pressed: deviceImage(nl01.variants.day.pressed),
    darkPressed: deviceImage(nl01.variants.night.pressed),
  },
  nl02: {
    code: nl02.code,
    ...navigationArtwork(nl02.variants.body),
    switch: deviceImage(nl02.variants.switch.image),
    switchThumbnail: deviceImage(nl02.variants.switch.thumbnail, 'navigation'),
  },
  nl03: { code: nl03.code, ...navigationArtwork(nl03.variants.body) },
  nl04: {
    code: nl04.code,
    ...navigationArtwork(nl04.variants.wide),
    compact: deviceImage(nl04.variants.compact.image),
  },
  nl05: {
    code: nl05.code,
    ...navigationArtwork(nl05.variants.body),
    lever: deviceImage(nl05.variants.lever.image),
    leverThumbnail: deviceImage(nl05.variants.lever.thumbnail, 'navigation'),
    slides,
  },
  nl06: {
    code: nl06.code,
    ...navigationArtwork(nl06.variants.day),
    dark: deviceImage(nl06.variants.night.image),
    darkThumbnail: deviceImage(nl06.variants.night.thumbnail, 'navigation'),
  },
  nl07: { code: nl07.code, src: '/mark.svg' },
  nl08: {
    code: nl08.code,
    src: deviceImage(nl08.variants.body.image),
    pressed: deviceImage(nl08.variants.body.pressed),
  },
  nl09: {
    code: nl09.code,
    src: deviceImage(nl09.variants.wide.image),
    size: nl09.variants.wide.size,
    compact: deviceImage(nl09.variants.compact.image),
    compactSize: nl09.variants.compact.size,
  },
  nl10: {
    code: nl10.code,
    src: deviceImage(nl10.variants.comment.image, 'email'),
    size: nl10.variants.comment.size,
    reply: deviceImage(nl10.variants.reply.image, 'email'),
    replySize: nl10.variants.reply.size,
  },
  // The panel layers are bundled by Vite from the devices package.
  nl11: { code: nl11.code, body: nl11.variants.body.image, parts: nl11.variants.body.parts },
  nl12: { code: nl12.code, src: deviceImage(nl12.variants.compact.thumbnail, 'navigation') },
} satisfies Record<keyof typeof manifest, unknown>

for (const id of Object.keys(catalog)) {
  if (!Object.hasOwn(devices, id)) throw new Error(`Missing portfolio mapping for ${id}`)
}

const source = `// Generated from manifest.json by @nelsonlaidev/scripts devices:generate. Do not edit.
export const devices = ${JSON.stringify(devices)} as const

export type DeviceId = keyof typeof devices
`
const formatted = execFileSync(path.join(root, 'node_modules/.bin/oxfmt'), ['--stdin-filepath', output], {
  cwd: root,
  input: source,
  encoding: 'utf-8',
})

if (mode === '--stdin') {
  process.stdout.write(formatted)
} else if (mode === '--write') {
  writeFileSync(output, formatted)
} else if (mode === '--check') {
  if (!existsSync(output) || readFileSync(output, 'utf-8') !== formatted) {
    throw new Error('Device registry is out of date. Run pnpm --filter @nelsonlaidev/scripts devices:generate')
  }
} else {
  throw new Error('Expected --write, --check or --stdin')
}
