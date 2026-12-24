import { defineConfig } from '@pandacss/dev'

export default defineConfig({
  designSystem: '@detent/ui',
  include: ['./src/**/*.{ts,tsx}'],
  exclude: ['./src/tests/**'],
  preflight: true,
})
