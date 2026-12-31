import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts', 'src/json-ld.ts', 'src/server.ts', 'src/vite.ts'],
  format: 'esm',
  platform: 'neutral',
  deps: { neverBundle: [/^node:/] },
  target: 'es2022',
  dts: true,
})
