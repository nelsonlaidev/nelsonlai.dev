import type { ServerEntry } from '@tanstack/react-start/server-entry'

import { wrapFetchWithSentry } from '@sentry/tanstackstart-react'
import handler, { createServerEntry } from '@tanstack/react-start/server-entry'

import { ENV } from './env'
import { reportUnexpectedError } from './lib/error-monitoring'
import { paraglideMiddleware } from './paraglide/server'

const entry: ServerEntry = {
  async fetch(request, opts) {
    try {
      return await paraglideMiddleware(request, async () => handler.fetch(request, opts))
    } catch (error) {
      reportUnexpectedError(error)
      throw error
    }
  },
}

export default createServerEntry(
  ENV.SENTRY_DSN && !ENV.CI && process.env.NODE_ENV === 'production' ? wrapFetchWithSentry(entry) : entry,
)
