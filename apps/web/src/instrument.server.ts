import * as Sentry from '@sentry/tanstackstart-react'

import { ENV } from './env'
import { errorMonitoringOptions } from './lib/error-monitoring'

if (process.env.NODE_ENV === 'production' && !ENV.CI && ENV.SENTRY_DSN) {
  Sentry.init({
    ...errorMonitoringOptions('server', ENV.SITE_URL),
    dsn: ENV.SENTRY_DSN,
    enableOpenTelemetrySetup: false,
    enableRuntimeChannelInjection: false,
    includeLocalVariables: false,
    integrations: (integrations) => integrations.filter(({ name }) => name !== 'Http' && name !== 'RequestData'),
  })
}
