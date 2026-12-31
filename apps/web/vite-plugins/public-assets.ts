import type { Plugin } from 'vite'

import { createHash } from 'node:crypto'
import { globSync, readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'

import { devices } from '@nelsonlaidev/devices'
import sharp from 'sharp'

import { projectImages } from './og-artwork.ts'

export const emailFontPath = '/fonts/geist-latin-wght-normal.woff2'
const resolveFile = createRequire(import.meta.url).resolve
const moduleId = 'virtual:home-artwork'
const contentId = 'virtual:content-artwork'
const publicDir = path.resolve(import.meta.dirname, '../public')

// Preserve the 13:10 and 55:37 frames exactly so the projected controls and prints stay aligned.
const instrumentWidths = [520, 780, 1040, 1248, 1456]
const projectWidths = [385, 495, 605, 715, 880, 990]
const sources = [
  { src: devices.nl01.src, widths: instrumentWidths },
  { src: devices.nl01.dark, widths: instrumentWidths },
  ...projectImages.map((src) => ({ src, widths: projectWidths })),
]

const contentSources = [
  ...[devices.nl06.src, devices.nl06.dark].map((src) => ({ src, widths: [480, 768, 1080] })),
  ...globSync('images/{uses,website-icons,blog}/**/*.{png,jpg,webp}', { cwd: publicDir })
    .toSorted()
    .map((file) => {
      const src = `/${file.split(path.sep).join('/')}`
      return { src, widths: src.startsWith('/images/blog/') ? [480, 768, 1080, 1536] : [48, 96, 144] }
    }),
]

type PublicAsset = { data: Buffer; type: string }

async function buildArtwork(assets: Map<string, PublicAsset>, images: typeof sources) {
  const entries = await Promise.all(
    images.map(async ({ src, widths }) => {
      const image = sharp(assets.get(src)?.data ?? (await readFile(path.join(publicDir, src))))
      const { width } = await image.metadata()
      const candidates = await Promise.all(
        widths
          .filter((w) => w < width)
          .map(async (w) => {
            const data = await image.clone().resize(w).webp({ quality: 90 }).toBuffer()
            const hash = createHash('sha256').update(data).digest('hex').slice(0, 12)
            const url = `/assets/${path.parse(src).name}-${w}-${hash}.webp`
            assets.set(url, { data, type: 'image/webp' })
            return `${url} ${w}w`
          }),
      )
      return [src, [...candidates, `${src} ${width}w`].join(', ')]
    }),
  )
  return `export default ${JSON.stringify(Object.fromEntries(entries))}`
}

export function publicAssetsPlugin(): Plugin {
  const assets = new Map<string, PublicAsset>([
    [
      emailFontPath,
      {
        data: readFileSync(resolveFile('@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')),
        type: 'font/woff2',
      },
    ],
    ['/mark.svg', { data: readFileSync(resolveFile('@nelsonlaidev/ui/mark.svg')), type: 'image/svg+xml' }],
  ])
  const deviceDir = path.dirname(resolveFile('@nelsonlaidev/devices'))
  for (const file of globSync('images/**/*.{png,webp,svg}', { cwd: deviceDir })) {
    const type = file.endsWith('.svg') ? 'image/svg+xml' : `image/${path.extname(file).slice(1)}`
    assets.set(`/${file.split(path.sep).join('/')}`, { data: readFileSync(path.join(deviceDir, file)), type })
  }

  const artwork = new Map<string, Promise<string>>()

  return {
    name: 'workspace-public-assets',
    resolveId(id) {
      return id === moduleId || id === contentId ? `\0${id}` : null
    },
    async load(id) {
      if (id !== `\0${moduleId}` && id !== `\0${contentId}`) return
      // Share candidates between server and client without loading article URLs on the homepage.
      const existing = artwork.get(id)
      if (existing) return existing
      const candidates = buildArtwork(assets, id === `\0${moduleId}` ? sources : contentSources)
      artwork.set(id, candidates)
      return candidates
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const url = request.url?.split('?')[0] ?? ''
        const asset = assets.get(url)
        if (!asset || (request.method !== 'GET' && request.method !== 'HEAD')) {
          next()
          return
        }

        response.setHeader('Content-Type', asset.type)
        response.setHeader('Content-Length', asset.data.byteLength)
        if (url === emailFontPath) response.setHeader('Access-Control-Allow-Origin', '*')
        response.end(request.method === 'HEAD' ? undefined : asset.data)
      })
    },
    generateBundle() {
      if (this.environment.name !== 'client') return
      for (const [url, asset] of assets) {
        this.emitFile({ type: 'asset', fileName: url.slice(1), source: asset.data })
      }
    },
  }
}
