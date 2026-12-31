import { defineConfig, devices } from '@playwright/test'

import config, { memberState } from './playwright.config'

const profiles = [
  { name: 'chromium', use: { ...devices['Desktop Chrome'], forcedColors: 'active' } },
  {
    name: 'firefox',
    use: {
      ...devices['Desktop Firefox'],
      launchOptions: {
        // Firefox opens WebP downloads in a new tab without emitting Playwright's download event.
        firefoxUserPrefs: { 'browser.download.viewableInternally.enabledTypes': 'xml,svg,avif,jxl' },
      },
    },
  },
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
  use: { ...config.use, permissions: [] },
  projects: [
    { name: 'setup', testMatch: '**/*.setup.ts', teardown: 'teardown' },
    ...profiles.flatMap(({ name, use }) => {
      const files = name === 'firefox' || name === 'webkit' ? '**/*.test.ts' : 'devices.test.ts'
      return [
        { name, use, testMatch: `unauthenticated/${files}`, dependencies: ['setup'] },
        {
          name: `${name}-authenticated`,
          use: { ...use, storageState: memberState },
          testMatch: `authenticated/${files}`,
          dependencies: ['setup'],
        },
      ]
    }),
    { name: 'teardown', testMatch: '**/*.teardown.ts' },
  ],
})
