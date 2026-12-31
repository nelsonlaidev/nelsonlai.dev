import type { Plugin } from 'vite'

import { globSync } from 'node:fs'
import path from 'node:path'

import { devices } from '@nelsonlaidev/devices'

const moduleId = 'virtual:og-artwork'

export const projectImages = globSync(
  ['images/devices/{links,uprest,keycap,scoutly-clear}.webp', 'images/devices/projects/*.webp'],
  { cwd: path.resolve(import.meta.dirname, '../public') },
).map((file) => `/${file.split(path.sep).join('/')}`)

// Vite needs literal import paths. Only include the plates used by the server's share cards.
const images = [
  ...projectImages,
  devices.nl02.src,
  devices.nl02.switch,
  devices.nl03.src,
  devices.nl04.src,
  devices.nl05.src,
  devices.nl05.lever,
  devices.nl05.slides[0].src,
  devices.nl06.src,
  devices.nl08.src,
  devices.nl10.src,
  devices.nl11.body,
  ...Object.values(devices.nl11.parts),
]

export const ogArtworkPlugin: Plugin = {
  name: 'og-artwork',
  resolveId(id) {
    return id === moduleId ? `\0${moduleId}` : null
  },
  load(id) {
    if (id !== `\0${moduleId}`) return
    const entries = images.map((src) => {
      const devicePath = src.startsWith('/') ? src : `/nl11/${src}`
      const file = projectImages.includes(src) ? `/public${src}?inline` : `@nelsonlaidev/devices${devicePath}?inline`
      return `${JSON.stringify(src)}: () => import(${JSON.stringify(file)}).then(m => m.default)`
    })
    return `export default {${entries.join(',')}}`
  },
}
