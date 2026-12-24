import { authClient } from '@detent/auth/client'
import { css } from '@detent/ui/css'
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
    <section
      id='comments'
      tabIndex={-1}
      className={css({ scrollMarginTop: '8', outlineStyle: 'none' })}
      aria-labelledby='comments-title'
    >
      <h2
        id='comments-title'
        className={css({
          display: 'flex',
          gap: '[.7rem]',
          alignItems: 'center',
          marginBottom: '[1.65rem]',
          fontSize: '[1.85rem]',
          fontWeight: 'semibold',
          letterSpacing: 'heading',
          lineHeight: 'heading',
          _cjk: { letterSpacing: 'normal' },
        })}
      >
        {m.blog_comments_conversation()}
        <span
          className={css({
            color: 'muted-foreground',
            fontFamily: 'mono',
            fontSize: 'md',
            fontWeight: 'book',
            letterSpacing: 'normal',
            lineHeight: 'normal',
          })}
        >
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
