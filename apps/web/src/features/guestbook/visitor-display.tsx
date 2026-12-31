import type { VisitorControls } from '@nelsonlaidev/devices/nl03'
import type { GuestbookMessage } from './types'

import { VisitorDisplay as Display } from '@nelsonlaidev/devices/nl03'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { UserAvatar } from '@/components/user-avatar'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { guestbookAuthorName } from './author-name'

type VisitorDisplayProps = VisitorControls & {
  messages: GuestbookMessage[]
  previewId?: string
}

export function VisitorDisplay(props: VisitorDisplayProps) {
  const { messages, previewId, ...controls } = props
  const { page } = controls

  // Keep the paging controls focused and enabled while the next page loads.
  const visitors = useQuery(
    orpc.guestbook.visitors.queryOptions({ input: { page }, placeholderData: keepPreviousData }),
  )
  const displayedPage = visitors.data?.page ?? page
  const pages = visitors.data?.pages ?? 1
  const standby = visitors.isSuccess && visitors.data.items.length === 0

  // Prefer a loaded message's full body over the visitor's truncated preview.
  const preview = previewId
    ? (messages.find((item) => item.id === previewId) ??
      visitors.data?.items.find((visitor) => visitor.messageId === previewId))
    : undefined
  let readout: string = m.guestbook_recent()
  if (preview) {
    const name = 'user' in preview ? preview.user.name : preview.name
    const body = 'body' in preview ? preview.body : preview.preview
    readout = `${guestbookAuthorName(preview.userId, name)} · ${body}`
  }

  return (
    <Display
      {...controls}
      readout={readout}
      displayedPage={displayedPage}
      pages={pages}
      standby={standby}
      previewUserId={preview?.userId}
      loaded={!!visitors.data}
      loadingPage={visitors.isPlaceholderData}
      failed={visitors.isError}
      onRetry={() => {
        void visitors.refetch()
      }}
      labels={{
        adminPaginationPageOf: m.admin_pagination_page_of,
        retry: m.common_retry(),
        errorFailedToLoadMessages: m.error_failed_to_load_messages(),
        next: m.guestbook_next(),
        prev: m.guestbook_prev(),
        recent: m.guestbook_recent(),
        standby: m.guestbook_standby(),
      }}
      items={visitors.data?.items.map((visitor) => ({
        userId: visitor.userId,
        messageId: visitor.messageId,
        label: `${guestbookAuthorName(visitor.userId, visitor.name)} · ${visitor.preview}`,
        avatar: (
          <UserAvatar
            id={visitor.userId}
            name={guestbookAuthorName(visitor.userId, visitor.name)}
            avatarSeed={visitor.avatarSeed}
            author={visitor.role === 'admin'}
            className='size-[7.65cqw]! rounded-[1.1cqw] [&_path]:fill-[#13151a]'
          />
        ),
      }))}
    />
  )
}
