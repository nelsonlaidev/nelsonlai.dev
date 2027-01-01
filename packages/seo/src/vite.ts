import type { Plugin } from 'vite'

import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

type WebManifestOptions = {
  name: string
  themeColor: string
  backgroundColor?: string
  iconsDir?: string
}

export function webManifestPlugin(options: WebManifestOptions): Plugin {
  const manifest = {
    display: 'standalone',
    name: options.name,
    theme_color: options.themeColor,
    background_color: options.backgroundColor ?? options.themeColor,
    icons: [192, 512].map((size) => ({
      src: `/web-app-manifest-${size}x${size}.png`,
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose: 'any maskable',
    })),
    id: '/',
    start_url: '/',
    scope: '/',
  }
  const assets = new Map<string, { source: string | Buffer; type: string }>([
    ['/site.webmanifest', { source: `${JSON.stringify(manifest, null, 2)}\n`, type: 'application/manifest+json' }],
  ])

  if (options.iconsDir) {
    const types = new Map([
      ['.svg', 'image/svg+xml'],
      ['.png', 'image/png'],
      ['.ico', 'image/x-icon'],
    ])
    for (const file of readdirSync(options.iconsDir)) {
      const type = types.get(path.extname(file))
      if (type) assets.set(`/${file}`, { source: readFileSync(path.join(options.iconsDir, file)), type })
    }
  }

  return {
    name: 'web-manifest',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const asset = assets.get(request.url?.split('?')[0] ?? '')
        if (!asset || (request.method !== 'GET' && request.method !== 'HEAD')) {
          next()
          return
        }

        response.setHeader('Content-Type', asset.type)
        response.end(request.method === 'HEAD' ? undefined : asset.source)
      })
    },
    generateBundle() {
      if (this.environment.name !== 'client') return
      for (const [url, { source }] of assets) {
        this.emitFile({ type: 'asset', fileName: url.slice(1), source })
      }
    },
  }
}
