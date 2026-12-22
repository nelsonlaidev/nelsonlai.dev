import type { GuestbookCursor } from './types'

import { orpc } from '@/lib/orpc-client'

export function guestbookMessagesInfiniteOptions(sort: 'newest' | 'oldest' = 'newest', userId?: string) {
  return orpc.guestbook.list.infiniteOptions({
    input: (cursor: GuestbookCursor) => ({ cursor, sort, limit: 8 }),
    queryKey: [...orpc.guestbook.list.key(), { sort, userId }],
    initialPageParam: undefined,
    getNextPageParam: (page) => page.nextCursor,
  })
}
