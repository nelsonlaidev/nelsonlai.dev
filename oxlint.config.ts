import { defineConfig, pandacss, paraglide, playwright, react, vitest } from '@nelsonlaidev/oxlint-config'

export default defineConfig({
  overrides: [
    react(),
    pandacss({
      files: ['packages/ui/src/**/*.{ts,tsx}', 'apps/web/src/**/*.{ts,tsx}', 'apps/storybook/stories/**/*.tsx'],
      rules: {
        // Editorial layouts use optical offsets between elements.
        '@pandacss/no-margin-properties': 'off',
        '@pandacss/prefer-token': ['error', { categories: ['colors', 'fonts'] }],
      },
    }),
    playwright({
      files: ['apps/web/src/tests/e2e/**/*.test.{ts,tsx}'],
      rules: {
        'playwright/expect-expect': ['error', { assertFunctionNames: ['a11y'] }],
      },
    }),
    vitest({
      files: ['apps/web/src/tests/unit/**/*.test.{ts,tsx}', 'packages/**/*.test.{ts,tsx}'],
    }),
    paraglide(),
  ],
})
