import type { ServerEntry } from '@tanstack/react-start/server-entry'

import { wrapFetchWithSentry } from '@sentry/tanstackstart-react'
import handler, { createServerEntry } from '@tanstack/react-start/server-entry'

import { ENV } from './env'
import { reportUnexpectedError } from './lib/error-monitoring'
import { deLocalizeUrl, isLocale, localizeUrl } from './paraglide/runtime'
import { paraglideMiddleware } from './paraglide/server'

const entry: ServerEntry = {
  async fetch(request, opts) {
    if (request.method === 'GET' || request.method === 'HEAD') {
      const url = new URL(request.url)
      const lang = url.searchParams.get('lang')
      const canonicalPath = deLocalizeUrl(url).pathname
      const section = /^\/design\/(components|devices)\/?$/.exec(canonicalPath)?.[1]
      const preview = /^\/emails\/?$/.test(canonicalPath)

      // Preview URLs used lang for the interface and locale for the recipient.
      if (section || (preview && isLocale(lang))) {
        const target = isLocale(lang) ? localizeUrl(url, { locale: lang }) : url
        if (isLocale(lang)) target.searchParams.delete('lang')

        if (section) {
          target.pathname = target.pathname.replace(/\/(components|devices)\/?$/, '')
          target.searchParams.delete('view')
          target.hash = section
        }

        return new Response(null, {
          status: 302,
          headers: { Location: target.pathname + target.search + target.hash, 'Cache-Control': 'no-store' },
        })
      }
    }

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
