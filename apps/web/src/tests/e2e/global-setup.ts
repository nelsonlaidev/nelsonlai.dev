import type { FullConfig } from '@playwright/test'

import { ENV } from '@/env'
import { validateLocalDatabaseUrl } from '@/server/db/validate-local-database-url'

export default function globalSetup(config: FullConfig) {
  if (!ENV.SITE_URL || config.projects.some((project) => project.use.baseURL !== ENV.SITE_URL)) {
    throw new Error('Playwright requires SITE_URL to match the local HTTP preview on localhost with an explicit port.')
  }
  const { label } = validateLocalDatabaseUrl(ENV.DATABASE_URL)
  console.log(`Playwright database: ${label}`)
}
