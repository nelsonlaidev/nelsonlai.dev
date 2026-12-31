import type { ErrorEvent, EventHint } from '@sentry/tanstackstart-react'

import { COMMON_ERROR_STATUSES, MalformedResponseError, ORPCError } from '@orpc/client'
import * as Sentry from '@sentry/tanstackstart-react'
import { getRouterInstance } from '@tanstack/react-start'

declare const __SENTRY_RELEASE__: string

const reported = new WeakSet<object>()

const safeContentTypes = new Set(['application/json', 'application/problem+json', 'text/html', 'text/plain'])

function safeHttpStatus(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 100 && value <= 599 ? value : undefined
}

const safeMessages = new Set([
  'Invalid RPC response format.',
  'Malformed oRPC Response',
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
  if (value && safeMessages.has(value)) return value
  // oRPC can infer the message from the response body.
  if (type === 'MalformedResponseError') return 'Malformed oRPC Response'
  if (!value) return type ?? 'Unexpected error'

  // Preserve useful diagnostic templates without copying arbitrary error text.
  const reactError = /^Minified React error #\d{1,4}\b/.exec(value)
  if (reactError) return reactError[0]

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

export function reportUnexpectedError(
  error: unknown,
  runtime: 'browser' | 'server' = 'server',
  details?:
    | { path: readonly string[]; signal: AbortSignal | undefined }
    | {
        react: 'caught' | 'uncaught' | 'recoverable'
        componentStack: string | null | undefined
      },
) {
  if (!Sentry.getClient() || !isUnexpectedError(error)) return

  // Server RPC failures are reported before their serialized errors reach the browser.
  if (runtime === 'browser' && error instanceof ORPCError) return

  if (typeof error === 'object' && error !== null) {
    if (reported.has(error)) return
    reported.add(error)
  }

  const tags: Record<string, string> = {}
  if (runtime === 'browser' && typeof window !== 'undefined') {
    // The client router is synchronous and may not exist during startup.
    const router = getRouterInstance() as ReturnType<typeof getRouterInstance> | undefined
    const match = router && 'state' in router ? router.state.matches.at(-1) : undefined
    if (match) tags['route.id'] = match.routeId
  }

  if (details && 'path' in details) {
    const { path, signal } = details
    if (path.length === 2 && path.every((part) => /^[a-z][a-z0-9]*$/i.test(part))) {
      tags['rpc.procedure'] = path.join('.')
    }
    tags['rpc.aborted'] = signal ? String(signal.aborted) : 'unknown'
  }

  if (details && 'react' in details) {
    tags['react.error_type'] = details.react
    // Keep only component names. Source locations can contain URLs and query strings.
    const names: string[] = []
    for (const line of details.componentStack?.split('\n', 32) ?? []) {
      const name = /^\s*at ([\w$]{1,64})(?: \(.*\))?\s*$/.exec(line)?.[1]
      if (name) names.push(name)
      if (names.length === 12) break
    }
    if (names.length > 0) tags['react.component_stack'] = names.join(' > ').slice(0, 200)
  }

  Sentry.captureException(error, { tags })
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
      event.breadcrumbs = event.breadcrumbs?.map(({ category, level, timestamp, type, data }) => {
        const status = type === 'http' ? safeHttpStatus(data?.status_code) : undefined
        return { category, level, timestamp, type, data: status ? { status_code: status } : undefined }
      })

      if (hint.originalException instanceof MalformedResponseError) {
        const { status, headers } = hint.originalException.response
        const header = headers['content-type']
        const contentType = typeof header === 'string' ? header.split(';')[0]?.trim().toLowerCase() : undefined
        event.tags ??= {}
        event.tags['http.status_code'] = safeHttpStatus(status)
        const fallback = header ? 'other' : 'missing'
        event.tags['rpc.content_type'] = contentType && safeContentTypes.has(contentType) ? contentType : fallback
      }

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
