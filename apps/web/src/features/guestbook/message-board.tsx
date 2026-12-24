import { authClient } from '@detent/auth/client'
import { Skeleton } from '@detent/ui/components/skeleton'
import { css } from '@detent/ui/css'

import { LoadingStatus } from '@/components/loading-status'

import { MessageBox } from './message-box'

export function MessageBoard(props: { onCreated?: (id: string) => void }) {
  const session = authClient.useSession()

  return (
    <div className={css({ maxWidth: '2xl', width: 'full', marginInline: 'auto' })}>
      {session.isPending ? (
        <Skeleton className={css({ borderRadius: 'panel', width: 'full', height: '52' })}>
          <LoadingStatus />
        </Skeleton>
      ) : (
        <MessageBox key={session.data?.user.id} onCreated={props.onCreated} user={session.data?.user} />
      )}
    </div>
  )
}
