import { defineConfig } from '@pandacss/dev'

export default defineConfig({
  designSystem: '@detent/ui',
  include: ['./stories/**/*.{ts,tsx}'],
  preflight: true,
})
