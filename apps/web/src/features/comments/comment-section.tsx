import { authClient } from '@detent/auth/client'
import NumberFlow from '@number-flow/react'
import { useQuery } from '@tanstack/react-query'

import { PendingCount } from '@/components/pending-count'
import { QueryErrorMessage } from '@/components/query-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { CommentComposer } from './comment-composer'
import { CommentList } from './comment-list'
import { ReplyDrafts } from './reply-drafts'

type CommentSectionProps = {
  slug: string
  highlightedCommentId?: string
  highlightedReplyId?: string
}

export function CommentSection(props: CommentSectionProps) {
  const { slug, highlightedCommentId, highlightedReplyId } = props
  const session = authClient.useSession()
  const userId = session.data?.user.id
  const query = useQuery(orpc.comments.counts.queryOptions({ input: { slug } }))

  const countFallback = query.isLoadingError ? <QueryErrorMessage inline query={query} /> : <PendingCount />

  return (
    <section id='comments' tabIndex={-1} className='scroll-mt-8 outline-none' aria-labelledby='comments-title'>
      <h2
        id='comments-title'
        className='mb-[1.65rem] flex items-center gap-[.7rem] text-[1.85rem]/[1.22] font-semibold tracking-[-.04em] in-[:is(:lang(zh),:lang(ja))]:tracking-normal'
      >
        {m.blog_comments_conversation()}
        <span className='font-mono text-base/[normal] font-[450] tracking-normal text-muted-foreground'>
          {query.data ? (
            <NumberFlow data-testid='comment-count' value={query.data.comments + query.data.replies} />
          ) : (
            countFallback
          )}
        </span>
      </h2>
      <ReplyDrafts
        key={JSON.stringify([slug, userId, session.isPending])}
        slug={slug}
        userId={userId}
        pending={session.isPending}
      >
        <CommentComposer slug={slug} />
        {!session.isPending && (
          <CommentList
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
