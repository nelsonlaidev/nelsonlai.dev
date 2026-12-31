import { runInNewContext } from 'node:vm'

import { expect, test, vi } from 'vitest'

import { analyticsFilter } from '@/lib/analytics'
import { errorMonitoringOptions, reportUnexpectedError } from '@/lib/error-monitoring'

const captureException = vi.hoisted(() => vi.fn<(error: unknown, options: { tags: Record<string, string> }) => void>())

vi.mock('@sentry/tanstackstart-react', () => ({ getClient: () => ({}), captureException }))
vi.mock('@tanstack/react-start', () => ({
  getRouterInstance: () => ({
    state: { matches: [{ routeId: '/_main' }, { routeId: '/_main/blog/$slug', pathname: '/blog/private' }] },
  }),
}))

test('analytics excludes private pages and masked previews and strips sensitive URL parts', () => {
  const location = { pathname: '/projects', origin: 'https://example.org' }
  const history = { state: { projectPreview: false } }
  // Execute the same repository-owned inline script that runs before the deferred tracker.
  // oxlint-disable-next-line sonarjs/code-eval
  const filter = runInNewContext(`${analyticsFilter}\nwindow.umamiBeforeSend`, {
    window: { history },
    location,
    URL,
  }) as (type: string, payload: { url: string; referrer?: string; name?: string }) => unknown
  expect(filter('event', { url: '/projects?token=private#part', referrer: '/ja/account/settings' })).toEqual({
    url: '/projects',
    referrer: '',
  })
  history.state.projectPreview = true
  expect(filter('event', { url: '/projects/example' })).toBeNull()
  history.state.projectPreview = false
  expect(filter('event', { url: '/projects' })).toBeNull()
  expect(filter('event', { url: '/blog', referrer: 'https://outside.example/path?query' })).toEqual({
    url: '/blog',
    referrer: 'https://outside.example',
  })
  expect(filter('event', { url: '/zh-TW/%61%64%6D%69%6E' })).toBeNull()
  location.pathname = '/unsubscribe'
  expect(filter('event', { url: '/blog', name: 'github_click' })).toBeNull()
})

test.each(['browser', 'server'] as const)('%s diagnostics discard personal content', (runtime) => {
  const options = errorMonitoringOptions(runtime, 'https://example.org')
  const event = options.beforeSend(
    {
      type: undefined,
      message: 'private',
      request: { url: '/private' },
      user: { email: 'private@example.org' },
      extra: { body: 'private' },
      contexts: { form: { text: 'private' } },
      breadcrumbs: [{ type: 'http', message: 'private', data: { url: '/private', status_code: 503 } }],
      exception: {
        values: [
          {
            type: 'Error',
            value: 'private',
            stacktrace: { frames: [{ vars: { secret: 'private' }, context_line: 'private' }] },
          },
        ],
      },
    },
    {},
  )
  expect(event?.breadcrumbs?.[0]?.data).toEqual({ status_code: 503 })
  expect(JSON.stringify(event)).not.toContain('private')
  expect(
    options.beforeSend(
      { type: undefined },
      { originalException: Object.assign(new Error('Request canceled'), { name: 'AbortError' }) },
    ),
  ).toBeNull()
})

test('React diagnostics retain the route template and component names without locations', () => {
  const error = new Error('Minified React error #418')
  reportUnexpectedError(error, 'browser', {
    react: 'recoverable',
    componentStack:
      '\n    at span (<anonymous>)\n    at Post (https://example.org/private?token=secret:2:4)\n    at /private\n    at Layout',
  })

  expect(captureException).toHaveBeenLastCalledWith(error, {
    tags: {
      'route.id': '/_main/blog/$slug',
      'react.error_type': 'recoverable',
      'react.component_stack': 'span > Post > Layout',
    },
  })
})

test.each([
  [AbortSignal.abort('private'), 'true'],
  [new AbortController().signal, 'false'],
  [undefined, 'unknown'],
] as const)('RPC diagnostics report cancellation without the signal or its reason (%s)', (signal, aborted) => {
  const error = new Error('Malformed oRPC Response')
  reportUnexpectedError(error, 'browser', { path: ['spotify', 'nowPlaying'], signal })

  expect(captureException).toHaveBeenLastCalledWith(error, {
    tags: { 'route.id': '/_main/blog/$slug', 'rpc.procedure': 'spotify.nowPlaying', 'rpc.aborted': aborted },
  })
})
