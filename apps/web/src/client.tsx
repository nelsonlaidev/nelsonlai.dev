import './instrument.client'

import { StartClient } from '@tanstack/react-start/client'
import { startTransition, StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'

import { reportUnexpectedError } from './lib/error-monitoring'

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
    {
      onUncaughtError: (error, info) => {
        console.error(error)
        reportUnexpectedError(error, 'browser', { react: 'uncaught', componentStack: info.componentStack })
      },
      onCaughtError: (error, info) => {
        console.error(error)
        reportUnexpectedError(error, 'browser', { react: 'caught', componentStack: info.componentStack })
      },
      onRecoverableError: (error, info) => {
        console.error(error)
        reportUnexpectedError(error, 'browser', { react: 'recoverable', componentStack: info.componentStack })
      },
    },
  )
})
