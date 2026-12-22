import { defineConfig } from '@nelsonlaidev/oxfmt-config'

export default defineConfig({
  ignorePatterns: ['packages/db/src/migrations/**/snapshot.json'],
})
