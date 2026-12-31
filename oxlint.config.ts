import { defineConfig, paraglide, playwright, react, tailwindcss, vitest } from '@nelsonlaidev/oxlint-config'

export default defineConfig({
  overrides: [
    react(),
    tailwindcss({
      files: [
        'packages/devices/src/**/*.{ts,tsx}',
        'packages/ui/src/**/*.{ts,tsx}',
        'apps/web/src/**/*.{ts,tsx}',
        'apps/storybook/stories/**/*.tsx',
      ],
      rules: {
        'better-tailwindcss/no-unknown-classes': [
          'error',
          {
            ignore: ['prose', 'not-prose', 'shiki', 'detent-control', 'studio-action', 'mdx-lightbox', 'yarl__button'],
          },
        ],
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
  settings: {
    'better-tailwindcss': {
      cwd: './apps/web',
      entryPoint: './src/styles/index.css',
    },
  },
})
