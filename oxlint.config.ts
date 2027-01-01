import { defineConfig, paraglide, playwright, react, tailwindcss, vitest } from '@nelsonlaidev/oxlint-config'

export default defineConfig({
  overrides: [
    react(),
    tailwindcss({
      files: ['packages/devices/src/**/*.{ts,tsx}', 'packages/ui/src/**/*.{ts,tsx}', 'apps/web/src/**/*.{ts,tsx}'],
      rules: {
        'better-tailwindcss/no-unknown-classes': [
          'error',
          {
            ignore: ['prose', 'not-prose', 'shiki', 'detent-control', 'studio-action', 'mdx-lightbox', 'yarl__button'],
          },
        ],
      },
    }),
    tailwindcss({
      files: ['apps/docs/src/**/*.{ts,tsx}'],
      rules: {
        'better-tailwindcss/enforce-consistent-class-order': ['error', { cwd: './apps/docs' }],
        'better-tailwindcss/no-unknown-classes': [
          'error',
          { cwd: './apps/docs', ignore: ['prose', 'not-prose', 'detent-control'] },
        ],
      },
    }),
    tailwindcss({
      files: ['apps/status/src/**/*.{ts,tsx}', 'packages/devices/src/nl12/signal-monitor.tsx'],
      rules: {
        'better-tailwindcss/enforce-consistent-class-order': ['error', { cwd: './apps/status' }],
        'better-tailwindcss/no-unknown-classes': ['error', { cwd: './apps/status' }],
      },
    }),
    {
      // React Email templates define their own CSS classes.
      files: ['apps/web/src/server/email/**/*.tsx'],
      rules: { 'better-tailwindcss/no-unknown-classes': 'off' },
    },
    playwright({
      files: ['apps/web/src/tests/e2e/**/*.test.{ts,tsx}'],
      rules: {
        'playwright/expect-expect': ['error', { assertFunctionNames: ['a11y'] }],
      },
    }),
    vitest({
      files: [
        'apps/status/src/**/*.test.ts',
        'apps/web/src/server/**/*.test.ts',
        'apps/web/src/tests/unit/**/*.test.{ts,tsx}',
        'packages/**/*.test.{ts,tsx}',
      ],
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
