import type { ServerEntry } from '@tanstack/react-start/server-entry'

import { Duplex } from 'node:stream'
import { constants, createBrotliCompress, createGzip } from 'node:zlib'

import { wrapFetchWithSentry } from '@sentry/tanstackstart-react'
import handler, { createServerEntry } from '@tanstack/react-start/server-entry'
import Negotiator from 'negotiator'

import { ENV } from './env'
import { reportUnexpectedError } from './lib/error-monitoring'
import { cookieName, deLocalizeUrl, isLocale, localizeUrl } from './paraglide/runtime'
import { paraglideMiddleware } from './paraglide/server'

function compressHtml(request: Request, response: Response) {
  const { body } = response
  if (
    request.method !== 'GET' ||
    response.status !== 200 ||
    !body ||
    response.headers.get('content-type')?.split(';')[0] !== 'text/html' ||
    response.headers.has('content-encoding') ||
    response.headers.get('cache-control')?.includes('no-transform')
  ) {
    return response
  }

  // Only compress anonymous documents. A language preference does not identify a session.
  const cookies = request.headers.get('cookie')
  if (
    request.headers.has('authorization') ||
    response.headers.has('set-cookie') ||
    cookies?.split(';').some((cookie) => !cookie.trim().startsWith(`${cookieName}=`))
  ) {
    return response
  }

  const headers = new Headers(response.headers)
  headers.append('Vary', 'Accept-Encoding')
  const accept = request.headers.get('accept-encoding') ?? ''
  const encoding = new Negotiator({ headers: { 'accept-encoding': accept } }).encoding(['br', 'gzip', 'identity'])
  if (encoding !== 'br' && encoding !== 'gzip') return new Response(body, { headers })

  // Flush each SSR chunk so the browser can start loading assets before the document finishes.
  const compressor =
    encoding === 'br'
      ? createBrotliCompress({
          params: { [constants.BROTLI_PARAM_QUALITY]: 4 },
          flush: constants.BROTLI_OPERATION_FLUSH,
        })
      : createGzip({ flush: constants.Z_SYNC_FLUSH })

  headers.delete('Content-Length')
  headers.set('Content-Encoding', encoding)
  const stream = Duplex.toWeb(compressor) as ReadableWritablePair<Uint8Array, Uint8Array>
  return new Response(body.pipeThrough(stream), { headers })
}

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
      const response = await paraglideMiddleware(request, async () => handler.fetch(request, opts))
      return compressHtml(request, response)
    } catch (error) {
      reportUnexpectedError(error)
      throw error
    }
  },
}

export default createServerEntry(
  ENV.SENTRY_DSN && !ENV.CI && process.env.NODE_ENV === 'production' ? wrapFetchWithSentry(entry) : entry,
)
