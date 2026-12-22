import type { ErrorEvent, EventHint } from '@sentry/tanstackstart-react'

import { COMMON_ERROR_STATUSES, ORPCError } from '@orpc/client'
import * as Sentry from '@sentry/tanstackstart-react'

declare const __SENTRY_RELEASE__: string

const reported = new WeakSet<object>()

const safeMessages = new Set([
  'Failed to fetch',
  'fetch failed',
  'Load failed',
  'Network request failed',
  'NetworkError when attempting to fetch resource.',
  'Maximum call stack size exceeded',
  'Unexpected end of JSON input',
  'Invalid time value',
  'Out of memory',
  'Failed to execute request',
])

function safeDiagnosticMessage(value: string | undefined, type: string | undefined) {
  if (!value) return type ?? 'Unexpected error'
  if (safeMessages.has(value)) return value

  // Preserve useful diagnostic templates without copying arbitrary error text.
  const property = /^Cannot (read|set) properties of (undefined|null)\b/.exec(value)
  if (property) return `Cannot ${property[1]} properties of ${property[2]}`

  if (type === 'ReferenceError' && value.endsWith(' is not defined')) return 'Identifier is not defined'
  if (type === 'TypeError' && value.endsWith(' is not a function')) return 'Value is not a function'

  const networkCode =
    /\b(?:ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|EPIPE|ENETUNREACH|EHOSTUNREACH)\b/.exec(value)
  if (networkCode) return `Network failure: ${networkCode[0]}`

  return `${type ?? 'Unexpected error'} (details withheld)`
}

export const errorStatuses: Record<string, number> = {
  ...COMMON_ERROR_STATUSES,
  SESSION_NOT_FRESH: 403,
}

export function isUnexpectedError(error: unknown) {
  if (error instanceof Error && error.name === 'AbortError') return false
  if (error instanceof ORPCError && typeof error.code === 'string') return (errorStatuses[error.code] ?? 500) >= 500

  return true
}

export function reportUnexpectedError(error: unknown, runtime: 'browser' | 'server' = 'server') {
  if (!Sentry.getClient() || !isUnexpectedError(error)) return

  // Server RPC failures are reported before their serialized errors reach the browser.
  if (runtime === 'browser' && error instanceof ORPCError) return

  if (typeof error === 'object' && error !== null) {
    if (reported.has(error)) return
    reported.add(error)
  }

  Sentry.captureException(error)
}

export function errorMonitoringOptions(runtime: 'browser' | 'server', siteUrl: string) {
  const host = new URL(siteUrl).hostname

  return {
    environment: host === 'nelsonlai.dev' || host === 'www.nelsonlai.dev' ? 'production' : 'preview',
    release: typeof __SENTRY_RELEASE__ === 'string' ? __SENTRY_RELEASE__ || undefined : undefined,
    initialScope: { tags: { runtime } },
    sampleRate: 1,
    tracesSampleRate: 0,
    tracePropagationTargets: [],
    sendClientReports: false,
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      databaseQueryData: false,
      stackFrameVariables: false,
      frameContextLines: 0,
    },
    // Only known diagnostic templates are safe to retain; arbitrary text can contain secrets.
    beforeSend(event: ErrorEvent, hint: EventHint) {
      if (!isUnexpectedError(hint.originalException)) return null
      if (runtime === 'browser' && hint.originalException instanceof ORPCError) return null

      delete event.request
      delete event.user
      delete event.extra
      delete event.message
      delete event.logentry
      delete event.contexts
      delete event.transaction
      delete event.server_name
      event.breadcrumbs = event.breadcrumbs?.map(({ category, level, timestamp, type }) => ({
        category,
        level,
        timestamp,
        type,
      }))

      for (const exception of event.exception?.values ?? []) {
        exception.value = safeDiagnosticMessage(exception.value, exception.type)
        if (exception.mechanism) delete exception.mechanism.data
        for (const frame of exception.stacktrace?.frames ?? []) {
          delete frame.vars
          delete frame.pre_context
          delete frame.post_context
          delete frame.context_line
        }
      }

      return event
    },
    beforeSendLog: () => null,
    beforeSendMetric: () => null,
  } satisfies Parameters<typeof Sentry.init>[0]
}
