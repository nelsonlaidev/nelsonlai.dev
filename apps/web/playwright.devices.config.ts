import { defineConfig, devices } from '@playwright/test'

import config from './playwright.config'

const profiles = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'], forcedColors: 'active' } },
  { name: 'firefox', use: devices['Desktop Firefox'] },
  { name: 'webkit', use: devices['Desktop Safari'] },
  { name: 'iphone', use: { ...devices['iPhone 13'], colorScheme: 'dark' } },
  { name: 'android', use: { ...devices['Pixel 7'], reducedMotion: 'reduce' } },
  { name: 'ipad', use: { ...devices['iPad (gen 7)'], reducedMotion: 'reduce' } },
] satisfies NonNullable<typeof config.projects>

export default defineConfig({
  ...config,
  // Touch profiles can load multiple pages in a single test on a shared CI runner.
  timeout: 60_000,
  expect: { ...config.expect, timeout: 12_000 },
  testMatch: 'unauthenticated/devices.test.ts',
  use: { ...config.use, permissions: [] },
  projects: [
    { name: 'setup', testMatch: '**/*.setup.ts', teardown: 'teardown' },
    ...profiles.map((profile) => ({ ...profile, dependencies: ['setup'] })),
    { name: 'teardown', testMatch: '**/*.teardown.ts' },
  ],
})
