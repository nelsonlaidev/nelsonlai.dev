import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'

import { LoadingStatus } from '@/components/loading-status'

type PendingCountProps = {
  children?: React.ReactNode
}

export function PendingCount(props: PendingCountProps) {
  const { children = '000' } = props

  return (
    <span className='relative inline-block'>
      <LoadingStatus />
      <span aria-hidden='true' className='invisible'>
        {children}
      </span>
      <Skeleton aria-hidden='true' className='absolute inset-0' />
    </span>
  )
}
