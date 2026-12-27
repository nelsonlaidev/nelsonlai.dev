import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import manifest from '../../brand/src/manifest.json' with { type: 'json' }

const root = path.resolve(import.meta.dirname, '../../..')
const output = path.join(root, 'packages/brand/src/devices.ts')
const mode = process.argv[2]

// The workshop supplies the proposed catalog before it replaces any destination files.
const catalog = mode === '--stdin' ? (JSON.parse(readFileSync(0, 'utf-8')) as typeof manifest) : manifest
const { nl01, nl02, nl03, nl04, nl05, nl06, nl07, nl08, nl09, nl10, nl11, nl12 } = catalog

function deviceImage(file: string, directory = 'devices') {
  if (!/^[a-z0-9-]+\.(?:webp|png)$/.test(file)) throw new Error(`Invalid device image: ${file}`)
  return `/images/${directory}/${file}`
}

// Keep only the artwork and native navigation sizes used by the portfolio.
const devices = {
  nl01: {
    code: nl01.code,
    src: deviceImage(nl01.variants.day.image),
    dark: deviceImage(nl01.variants.night.image),
    pressed: deviceImage(nl01.variants.day.pressed),
    darkPressed: deviceImage(nl01.variants.night.pressed),
    size: nl01.variants.day.size,
  },
  nl02: {
    code: nl02.code,
    src: deviceImage(nl02.variants.body.image),
    switch: deviceImage(nl02.variants.switch.image),
    size: nl02.variants.body.size,
  },
  nl03: { code: nl03.code, src: deviceImage(nl03.variants.body.image), size: nl03.variants.body.size },
  nl04: {
    code: nl04.code,
    src: deviceImage(nl04.variants.wide.image),
    compact: deviceImage(nl04.variants.compact.image),
    size: nl04.variants.wide.size,
  },
  nl05: {
    code: nl05.code,
    src: deviceImage(nl05.variants.body.image),
    lever: deviceImage(nl05.variants.lever.image),
    size: nl05.variants.body.size,
  },
  nl06: {
    code: nl06.code,
    src: deviceImage(nl06.variants.day.image),
    dark: deviceImage(nl06.variants.night.image),
    size: nl06.variants.day.size,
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
    compact: deviceImage(nl09.variants.compact.image),
  },
  nl10: { code: nl10.code, src: deviceImage(nl10.variants.comment.image, 'email') },
  nl11: { code: nl11.code },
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
