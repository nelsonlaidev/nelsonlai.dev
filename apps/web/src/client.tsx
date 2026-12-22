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
      onUncaughtError: (error) => {
        console.error(error)
        reportUnexpectedError(error, 'browser')
      },
      onCaughtError: (error) => {
        console.error(error)
        reportUnexpectedError(error, 'browser')
      },
      onRecoverableError: (error) => {
        console.error(error)
        reportUnexpectedError(error, 'browser')
      },
    },
  )
})
