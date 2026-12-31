import type { Plugin } from 'vite'

import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

export function resolveCommitSha(cwd: string) {
  const sha = process.env.GIT_COMMIT_SHA?.trim()
  if (sha) return sha

  // Git is supplied by the developer's toolchain and has no fixed installation path.
  // oxlint-disable-next-line sonarjs/no-os-command-from-path
  const git = spawnSync('git', ['rev-parse', '--verify', 'HEAD'], { cwd, encoding: 'utf-8' })
  return git.status === 0 ? git.stdout.trim() : undefined
}

type WebManifestOptions = {
  name: string
  themeColor: string
  backgroundColor?: string
  sharedIcons?: boolean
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

  if (options.sharedIcons) {
    const directory = path.resolve(import.meta.dirname, '../icons')
    const types = new Map([
      ['.svg', 'image/svg+xml'],
      ['.png', 'image/png'],
      ['.ico', 'image/x-icon'],
    ])
    for (const file of readdirSync(directory)) {
      const type = types.get(path.extname(file))
      if (type) assets.set(`/${file}`, { source: readFileSync(path.join(directory, file)), type })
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
