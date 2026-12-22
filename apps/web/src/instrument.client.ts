import * as Sentry from '@sentry/tanstackstart-react'

import { ENV } from './env'
import { errorMonitoringOptions } from './lib/error-monitoring'

if (import.meta.env.PROD && !ENV.CI && ENV.SENTRY_DSN) {
  Sentry.init({
    ...errorMonitoringOptions('browser', ENV.SITE_URL),
    dsn: ENV.SENTRY_DSN,
    integrations: (integrations) => integrations.filter(({ name }) => name !== 'BrowserSession'),
  })
}
