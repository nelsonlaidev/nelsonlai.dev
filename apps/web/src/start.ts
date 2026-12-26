import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start'
import { setResponseHeader } from '@tanstack/react-start/server'

import { ENV } from './env'
import { SANDPACK_BUNDLER_URL, SANDPACK_EXPORT_URL } from './lib/sandpack'
import { SITE } from './lib/site'

function getContentSecurityPolicy() {
  // WebKit upgrades even loopback assets, but the local production preview serves plain HTTP.
  const site = new URL(ENV.SITE_URL)
  const localPreview = site.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(site.hostname)
  const appSources = ["'self'", ENV.UMAMI_URL && new URL(ENV.UMAMI_URL).origin].filter(Boolean).join(' ')
  const connectSources = [appSources, SITE.status, ENV.SENTRY_DSN && new URL(ENV.SENTRY_DSN).origin]
    .filter(Boolean)
    .join(' ')
  const imageSources = [
    "'self'",
    'https://i.scdn.co',
    'https://avatars.githubusercontent.com',
    'https://*.googleusercontent.com',
  ]
    .filter(Boolean)
    .join(' ')

  return [
    "default-src 'none'",
    // TanStack Start bootstraps hydration inline. The trusted, compiled MDX runtime evaluates function bodies.
    `script-src ${appSources} 'unsafe-inline' 'unsafe-eval'`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imageSources}`,
    "font-src 'self'",
    `connect-src ${connectSources}`,
    "media-src 'self'",
    "worker-src 'none'",
    `frame-src ${SANDPACK_BUNDLER_URL}`,
    "object-src 'none'",
    "manifest-src 'self'",
    "base-uri 'none'",
    `form-action 'self' ${SANDPACK_EXPORT_URL}`,
    "frame-ancestors 'none'",
    ...(localPreview ? [] : ['upgrade-insecure-requests']),
  ].join('; ')
}

const policy = import.meta.env.PROD ? getContentSecurityPolicy() : undefined

const securityMiddleware = createMiddleware().server(async ({ next }) => {
  if (policy) {
    setResponseHeader('Content-Security-Policy', policy)
  }

  return next()
})

export const startInstance = createStart(() => ({
  requestMiddleware: [
    securityMiddleware,
    createCsrfMiddleware({
      filter: (context) => context.handlerType === 'serverFn',
    }),
  ],
}))
