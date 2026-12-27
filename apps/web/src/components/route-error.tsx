import type { ErrorComponentProps } from '@tanstack/react-router'

import { toast } from '@nelsonlaidev/ui/components/toast'
import { useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'

import { reportUnexpectedError } from '@/lib/error-monitoring'
import { m } from '@/paraglide/messages'

import { Receiver } from './receiver'

export function RouteError(props: ErrorComponentProps) {
  const { error, reset } = props
  const router = useRouter()

  useEffect(() => {
    reportUnexpectedError(error, 'browser')
  }, [error])

  async function retry() {
    try {
      await router.invalidate()
      reset()
    } catch {
      toast.add({ type: 'error', title: m.common_error() })
    }
  }

  return (
    <Receiver
      retry={() => {
        void retry()
      }}
    />
  )
}
