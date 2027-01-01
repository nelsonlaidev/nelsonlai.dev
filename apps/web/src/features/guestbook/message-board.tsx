import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'

import { LoadingStatus } from '@/components/loading-status'
import { authClient } from '@/lib/auth-client'

import { MessageBox } from './message-box'

export function MessageBoard(props: { onCreated?: (id: string) => void }) {
  const session = authClient.useSession()

  return (
    <div className='mx-auto w-full max-w-2xl'>
      {session.isPending ? (
        <Skeleton className='h-52 w-full rounded-panel'>
          <LoadingStatus />
        </Skeleton>
      ) : (
        <MessageBox key={session.data?.user.id} onCreated={props.onCreated} user={session.data?.user} />
      )}
    </div>
  )
}
