import 'varlock/auto-load'

import { defineConfig, devices } from '@playwright/test'

import { ENV } from './src/env'

// Static tools can discover the projects without loading the web workspace environment.
const site = new URL(ENV.SITE_URL || 'http://localhost:3000')
const port = site.port || '3000'
const baseURL = `http://localhost:${port}`
const preview = `env -u __VARLOCK_ENV NODE_OPTIONS=--import=./src/tests/e2e/oauth-provider.ts pnpm preview --host localhost --port ${port} --strictPort`

export const memberState = './src/tests/e2e/.auth/user.json'

const touch = { ...devices['Pixel 7'], permissions: [], reducedMotion: 'reduce' as const }

export default defineConfig({
  globalSetup: './src/tests/e2e/global-setup.ts',
  testDir: './src/tests/e2e',
  fullyParallel: false,
  forbidOnly: ENV.CI,
  retries: ENV.CI ? 2 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    ...devices['Desktop Chrome'],
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    permissions: ['clipboard-read', 'clipboard-write'],
  },
  expect: { timeout: 8000 },
  projects: [
    { name: 'setup', testMatch: '**/*.setup.ts', teardown: 'teardown' },
    {
      name: 'authenticated',
      testMatch: 'authenticated/**/*.test.ts',
      use: { storageState: memberState },
      dependencies: ['setup'],
    },
    {
      name: 'touch',
      testMatch: 'unauthenticated/devices.test.ts',
      use: touch,
      dependencies: ['setup'],
      timeout: 60_000,
    },
    {
      name: 'touch-authenticated',
      testMatch: 'authenticated/devices.test.ts',
      use: { ...touch, storageState: memberState },
      dependencies: ['setup'],
      timeout: 60_000,
    },
    { name: 'unauthenticated', testMatch: 'unauthenticated/**/*.test.ts', dependencies: ['setup'] },
    {
      name: 'visual',
      testMatch: 'visual/**/*.test.ts',
      dependencies: ['setup'],
      use: { reducedMotion: 'reduce', timezoneId: 'UTC' },
      snapshotPathTemplate: '{testDir}/visual/snapshots/{platform}/{arg}{ext}',
      expect: { toHaveScreenshot: { animations: 'disabled', maxDiffPixelRatio: 0.001 } },
    },
    { name: 'teardown', testMatch: '**/*.teardown.ts' },
  ],
  webServer: {
    command: ENV.CI ? preview : `env -u __VARLOCK_ENV pnpm build && ${preview}`,
    url: baseURL,
    timeout: 180_000,
    reuseExistingServer: false,
    env: {
      BETTER_AUTH_URL: baseURL,
      GITHUB_CLIENT_ID: 'playwright-github',
      GITHUB_CLIENT_SECRET: 'test-github-secret',
      GOOGLE_CLIENT_ID: 'playwright-google',
      GOOGLE_CLIENT_SECRET: 'test-google-secret',
      GITHUB_TOKEN: '',
      SPOTIFY_CLIENT_ID: '',
      SPOTIFY_CLIENT_SECRET: '',
      SPOTIFY_REFRESH_TOKEN: '',
      WAKATIME_API_KEY: '',
      UMAMI_URL: '',
      UMAMI_WEBSITE_ID: '',
      UMAMI_API_TOKEN: '',
      SENTRY_DSN: '',
      NELSONLAI_API_KEY: '',
      DISCORD_WEBHOOK_URL: '',
      AUTHOR_EMAIL: '',
      RESEND_API_KEY: '',
    },
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
})
