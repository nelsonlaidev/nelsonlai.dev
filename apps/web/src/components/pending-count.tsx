import { Skeleton } from '@detent/ui/components/skeleton'
import { css } from '@detent/ui/css'

import { LoadingStatus } from '@/components/loading-status'

type PendingCountProps = {
  children?: React.ReactNode
}

export function PendingCount(props: PendingCountProps) {
  const { children = '000' } = props

  return (
    <span className={css({ display: 'inline-block', position: 'relative' })}>
      <LoadingStatus />
      <span aria-hidden='true' className={css({ visibility: 'hidden' })}>
        {children}
      </span>
      <Skeleton aria-hidden='true' className={css({ inset: '0', position: 'absolute' })} />
    </span>
  )
}
