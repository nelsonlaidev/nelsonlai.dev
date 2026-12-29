import type { Plugin } from 'vite'

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'

import { devices } from '@nelsonlaidev/brand/devices'
import sharp from 'sharp'

import { projectImages } from './og-artwork.ts'

export const emailFontPath = '/fonts/geist-latin-wght-normal.woff2'
const resolveFile = createRequire(import.meta.url).resolve
const moduleId = 'virtual:home-artwork'
const publicDir = path.resolve(import.meta.dirname, '../public')

// Preserve the 13:10 and 55:37 frames exactly so the projected controls and prints stay aligned.
const instrumentWidths = [520, 780, 1040, 1248, 1456]
const projectWidths = [385, 495, 605, 715, 880, 990]
const sources = [
  { src: devices.nl01.src, widths: instrumentWidths },
  { src: devices.nl01.dark, widths: instrumentWidths },
  ...projectImages.map((src) => ({ src, widths: projectWidths })),
]

type PublicAsset = { data: Buffer; type: string }

async function buildHomeArtwork(assets: Map<string, PublicAsset>) {
  const entries = await Promise.all(
    sources.map(async ({ src, widths }) => {
      const image = sharp(await readFile(path.join(publicDir, src)))
      const { width } = await image.metadata()
      const candidates = await Promise.all(
        widths
          .filter((w) => w < width)
          .map(async (w) => {
            const data = await image.clone().resize(w).webp({ quality: 90 }).toBuffer()
            const hash = createHash('sha256').update(data).digest('hex').slice(0, 12)
            const url = `/assets/${path.basename(src, '.webp')}-${w}-${hash}.webp`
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
    ['/mark.svg', { data: readFileSync(resolveFile('@nelsonlaidev/brand/mark.svg')), type: 'image/svg+xml' }],
  ])
  let artwork: Promise<string> | undefined

  return {
    name: 'workspace-public-assets',
    resolveId(id) {
      return id === moduleId ? `\0${moduleId}` : null
    },
    async load(id) {
      if (id !== `\0${moduleId}`) return
      // Share one set of candidates between server-rendered markup and the client bundle.
      artwork ??= buildHomeArtwork(assets)
      return artwork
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
