import type { Plugin } from 'vite'

import { glob } from 'node:fs/promises'
import path from 'node:path'

import { ALL_FORMATS, FilePathSource, Input } from 'mediabunny'

const publicDir = path.resolve(import.meta.dirname, '../public')
const moduleId = 'virtual:video-durations'

export function videoDurationsPlugin(): Plugin {
  return {
    name: 'video-durations',
    resolveId(id) {
      return id === moduleId ? `\0${moduleId}` : null
    },
    async load(id) {
      if (id !== `\0${moduleId}`) return

      const durations = new Map<string, number>()

      for await (const file of glob('**/*.{mp4,m4v,webm,mov}', { cwd: publicDir })) {
        const source = path.resolve(publicDir, file)
        this.addWatchFile(source)

        using input = new Input({ formats: ALL_FORMATS, source: new FilePathSource(source) })
        const duration = (await input.getDurationFromMetadata()) ?? (await input.computeDuration())

        durations.set(`/${file.split(path.sep).join('/')}`, duration)
      }

      return `export default new Map(${JSON.stringify([...durations])})`
    },
  }
}
