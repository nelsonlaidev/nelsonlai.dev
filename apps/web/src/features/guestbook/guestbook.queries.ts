import type { Outputs } from '@nelsonlaidev/api/routers'
import type { InfiniteData, QueryClient } from '@tanstack/react-query'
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

type MessagePage = Outputs['guestbook']['list']

export async function updateGuestbookMessage(
  client: QueryClient,
  id: string,
  change: { userId: string; like: Outputs['guestbook']['like'] } | { reply: Outputs['guestbook']['reply'] },
) {
  // Likes include viewer-specific state. An author's reply is shared by every viewer.
  const key = orpc.guestbook.list.key()
  const queryKey = 'like' in change ? [...key, { userId: change.userId }] : key
  const patch = 'like' in change ? change.like : change

  function updatePage(page: MessagePage) {
    const index = page.messages.findIndex((message) => message.id === id)
    const message = page.messages[index]
    if (!message) return

    return { ...page, messages: page.messages.with(index, { ...message, ...patch }) }
  }

  if ('reply' in change) void client.invalidateQueries({ queryKey: orpc.admin.key() })
  await client.cancelQueries({ queryKey })
  // A visitor link may have fetched a single message outside the infinite list.
  client.setQueriesData<MessagePage | InfiniteData<MessagePage>>({ queryKey }, (data) => {
    if (!data) return
    if ('messages' in data) return updatePage(data)

    const pages = data.pages.map((page) => updatePage(page) ?? page)
    return pages.some((page, index) => page !== data.pages[index]) ? { ...data, pages } : undefined
  })
}
