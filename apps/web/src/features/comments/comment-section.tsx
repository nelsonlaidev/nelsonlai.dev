import type { Locale } from '@/paraglide/runtime'

import { Skeleton } from '@nelsonlaidev/ui/components/skeleton'
import NumberFlow from '@number-flow/react'
import { useQuery } from '@tanstack/react-query'

import { LoadingStatus } from '@/components/loading-status'
import { QueryErrorMessage } from '@/components/query-error-message'
import { ReplyDrafts } from '@/components/reply-drafts'
import { authClient } from '@/lib/auth-client'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { CommentComposer } from './comment-composer'
import { CommentList } from './comment-list'

type CommentSectionProps = {
  locale: Locale
  slug: string
  highlightedCommentId?: string
  highlightedReplyId?: string
}

export function CommentSection(props: CommentSectionProps) {
  const { slug, highlightedCommentId, highlightedReplyId } = props
  const session = authClient.useSession()
  const userId = session.data?.user.id
  const query = useQuery(orpc.comments.counts.queryOptions({ input: { slug } }))

  const countFallback = query.isLoadingError ? (
    <QueryErrorMessage inline query={query} />
  ) : (
    <span className='relative inline-block'>
      <LoadingStatus />
      <span aria-hidden='true' className='invisible'>
        000
      </span>
      <Skeleton aria-hidden='true' className='absolute inset-0' />
    </span>
  )

  return (
    <section id='comments' tabIndex={-1} className='scroll-mt-8 outline-none' aria-labelledby='comments-title'>
      <h2
        id='comments-title'
        className='mb-[1.65rem] flex items-center gap-[.7rem] text-[1.85rem]/heading font-semibold tracking-heading cjk:tracking-normal'
      >
        {m.blog_comments_conversation()}
        <span className='font-mono text-base/[normal] font-book tracking-normal text-muted-foreground'>
          {query.data ? (
            <NumberFlow data-testid='comment-count' value={query.data.comments + query.data.replies} />
          ) : (
            countFallback
          )}
        </span>
      </h2>
      <ReplyDrafts
        key={JSON.stringify([slug, userId, session.isPending])}
        scope={`post:${slug}`}
        userId={userId}
        pending={session.isPending}
      >
        <CommentComposer locale={props.locale} slug={slug} />
        {!session.isPending && (
          <CommentList
            locale={props.locale}
            key={JSON.stringify([highlightedCommentId, highlightedReplyId])}
            slug={slug}
            highlightedCommentId={highlightedCommentId}
            highlightedReplyId={highlightedReplyId}
          />
        )}
      </ReplyDrafts>
    </section>
  )
}
