import type { Locale } from '@/paraglide/runtime'
import type { Comment } from './types'

import { getCommentLinkParams } from '@nelsonlaidev/api/lib/get-comment-link-params'
import { authClient } from '@nelsonlaidev/auth/client'
import { cn } from '@nelsonlaidev/ui/cn'
import { Badge } from '@nelsonlaidev/ui/components/badge'
import { DialogTrigger } from '@nelsonlaidev/ui/components/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@nelsonlaidev/ui/components/dropdown-menu'
import { toast } from '@nelsonlaidev/ui/components/toast'
import NumberFlow from '@number-flow/react'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CopyIcon, CornerUpLeftIcon, EllipsisIcon, HeartIcon, TrashIcon } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { use, useEffect, useId, useRef, useState } from 'react'

import { copyText } from '@/components/clipboard'
import { InfiniteQueryPagination } from '@/components/infinite-query-pagination'
import { LoadingStatus } from '@/components/loading-status'
import { ReplyDraftContext } from '@/components/reply-drafts'
import { UserAvatar } from '@/components/user-avatar'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { CommentComposer } from './comment-composer'
import { CommentMarkdown } from './comment-markdown'
import { commentListInfiniteOptions, updateCommentVote } from './comments.queries'
import { DeleteComment } from './delete-comment'

function quotePreview(body: string) {
  const plain = body
    .replaceAll(/!?\[([^[\]\n]{0,160})\]\([^\n)]{0,160}\)/g, '$1')
    .replaceAll(/^\s{0,3}(?:#{1,6}|[>\-+*])\s+/gm, '')
    .replaceAll(/[\x60*~]+/g, '')
    .replaceAll(/\s+/g, ' ')
    .trim()

  return /^.{0,100}/u.exec(plain)?.[0]
}

type CommentListProps = {
  locale?: Locale
  slug: string
  parent?: Pick<Comment, 'id' | 'isDeleted' | 'replyCount' | 'user' | 'replies'>
  highlightedCommentId?: string
  highlightedReplyId?: string
}

export function CommentList(props: CommentListProps) {
  const { slug, parent, highlightedCommentId, highlightedReplyId } = props
  const drafts = use(ReplyDraftContext)
  const parentId = parent?.id
  const replyPreview = parent?.replies
  const pinnedReplyId = parentId === highlightedCommentId ? highlightedReplyId : undefined
  const session = authClient.useSession()
  const options = commentListInfiniteOptions(
    {
      slug,
      sort: parent ? 'oldest' : 'newest',
      parentId,
      includeReplies: !parent,
      cursor: replyPreview?.nextCursor,
      highlightedCommentId: parentId ? pinnedReplyId : highlightedCommentId,
    },
    session.data?.user.id,
  )
  const query = useInfiniteQuery({
    ...options,
    enabled: ({ state }) => {
      if (session.isPending) return false
      if (!parent) return true
      if (parent.replyCount === 0) return false
      if (!replyPreview) return true

      // The root query includes the preview. The sentinel starts the first request
      // for more replies, then the query can refresh any pages it has loaded.
      return Boolean(replyPreview.nextCursor && state.data)
    },
  })

  const deferred = Boolean(replyPreview?.nextCursor && query.isPending)
  const previewComments = replyPreview?.comments ?? []
  const comments =
    replyPreview && !replyPreview.nextCursor
      ? previewComments
      : [...previewComments, ...(query.data?.pages.flatMap((page) => page.comments) ?? [])]

  const activeId = drafts?.active?.id
  const recipient = parent && (activeId === parent.id ? parent : comments.find((reply) => reply.id === activeId))

  return (
    <div
      data-replies={parent ? '' : undefined}
      className={
        parent
          ? 'mt-[.85rem] ml-[1.2rem] space-y-[1.2rem] border-l pl-[2.15rem] max-[561px]:ml-4 max-[561px]:pl-4'
          : 'mt-[1.9rem]'
      }
    >
      {comments.map((comment) => (
        <CommentItem
          locale={props.locale}
          key={comment.id}
          comment={comment}
          slug={slug}
          parent={parent}
          highlightedCommentId={highlightedCommentId}
          highlightedReplyId={highlightedReplyId}
        />
      ))}
      {(query.isLoading || query.isFetchingNextPage) && <LoadingStatus />}
      {(deferred || query.hasNextPage || query.isError) && (
        <InfiniteQueryPagination
          query={query}
          deferred={deferred}
          errorMessage={parent ? m.error_failed_to_load_replies() : m.error_failed_to_load_comments()}
          errorClassName='space-y-4 py-6 text-center text-sm text-muted-foreground'
        />
      )}
      {parent && !parent.isDeleted && recipient && !recipient.isDeleted && (
        <CommentComposer
          locale={props.locale}
          key={recipient.id}
          slug={slug}
          parentId={parent.id}
          replyToId={recipient.id}
          recipient={recipient.user?.name ?? m.common_labels_deleted_user()}
          onCancel={() => {
            drafts?.discard(recipient.id)
            document.querySelector<HTMLElement>(`#reply-${CSS.escape(recipient.id)}`)?.focus()
          }}
        />
      )}
    </div>
  )
}

type CommentItemProps = CommentListProps & {
  comment: Comment
}

function CommentItem(props: CommentItemProps) {
  const { comment, slug, parent, highlightedCommentId, highlightedReplyId } = props
  const likeDescriptionId = useId()
  const userName = comment.user?.name ?? m.common_labels_deleted_user()
  const drafts = use(ReplyDraftContext)
  const replying = drafts?.active?.id === comment.id
  const [deleteOpen, setDeleteOpen] = useState(false)
  const session = authClient.useSession()
  const queryClient = useQueryClient()
  const canDelete = !comment.isDeleted && session.data?.user.id === comment.userId
  const formattedDate = useFormattedDate(comment.createdAt, { formatName: 'long' })
  const highlighted = comment.id === (highlightedReplyId ?? highlightedCommentId)
  const elementRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const mutation = useMutation(
    orpc.comments.vote.mutationOptions({
      onSuccess: (vote, { id }) => {
        if (session.data) updateCommentVote(queryClient, slug, session.data.user.id, id, vote)
      },
      onError: (error) => {
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_something_went_wrong()) })
      },
    }),
  )
  const liked = mutation.isPending ? mutation.variables.isLike === true : comment.liked
  const likeCount = comment.likeCount + Number(liked) - Number(comment.liked)

  useEffect(() => {
    if (highlighted && !document.querySelector('dialog[open], [role="dialog"][data-open]')) {
      elementRef.current?.focus({ preventScroll: true })
      elementRef.current?.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'instant' : 'smooth' })
    }
  }, [highlighted, reducedMotion])

  useEffect(() => {
    if (comment.isDeleted) drafts?.discard(comment.id)
  }, [comment.id, comment.isDeleted, drafts])

  async function copyLink() {
    const url = new URL(globalThis.location.href)
    url.hash = ''
    url.search = new URLSearchParams(getCommentLinkParams(comment)).toString()
    await copyText(url.href, m.success_link_copied())
  }

  const heart = (
    <>
      <span className='sr-only' id={likeDescriptionId}>
        {m.admin_dashboard_stats_likes()} {likeCount}
      </span>
      <HeartIcon aria-hidden='true' />
      {likeCount > 0 && <NumberFlow value={likeCount} />}
    </>
  )

  return (
    <div className={cn(!parent && 'border-t py-[1.65rem]')}>
      <div
        ref={elementRef}
        id={`comment-${comment.id}`}
        tabIndex={-1}
        data-testid={`comment-${comment.id}`}
        className='grid scroll-mt-6 grid-cols-[2.4rem_minmax(0,1fr)] items-start gap-x-[.95rem] rounded-xl outline-offset-[.4rem] focus:bg-signal/5 in-data-replies:grid-cols-[2rem_minmax(0,1fr)] in-data-replies:gap-x-[.78rem] max-[561px]:grid-cols-[2rem_minmax(0,1fr)] max-[561px]:gap-x-[.68rem]!'
      >
        <UserAvatar
          aria-hidden='true'
          id={comment.user?.id}
          name={userName}
          avatarSeed={comment.user?.avatarSeed}
          author={comment.user?.role === 'admin'}
          className='aspect-square size-auto w-full rounded-control'
        />
        <div className='min-w-0'>
          <div className='flex min-h-[1.6rem] flex-wrap items-center gap-x-[.6rem] gap-y-1'>
            <strong dir='auto' className='font-[580] wrap-anywhere'>
              {userName}
            </strong>
            {comment.user?.role === 'admin' && (
              <span className='flex items-center gap-[.38rem] text-[.83rem] font-[530] before:size-[.45rem] before:rounded-xs before:bg-orange'>
                {m.blog_comments_author()}
              </span>
            )}
            <time
              dateTime={comment.createdAt.toISOString()}
              className='font-mono text-[.81rem]/[normal] tracking-tight text-muted-foreground max-[561px]:basis-full max-[561px]:text-[.8rem]'
            >
              {formattedDate ?? '–'}
            </time>
            {highlighted && (
              <Badge data-testid={`highlighted-comment-${comment.id}`}>{m.blog_comments_highlighted_comment()}</Badge>
            )}
          </div>
          {!comment.isDeleted &&
            comment.parentId &&
            comment.replyToId &&
            comment.replyToId !== comment.parentId &&
            (comment.quote ? (
              <Link
                to='/blog/$slug'
                params={{ slug }}
                search={{ comment: comment.parentId, reply: comment.replyToId }}
                className='group mt-[.23rem] flex min-h-8 max-w-full min-w-0 items-center gap-[.4rem] text-sm leading-control text-muted-foreground pointer-coarse:min-h-11'
                onClickCapture={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  const target = document.querySelector<HTMLElement>(`#comment-${CSS.escape(comment.replyToId ?? '')}`)
                  if (!target) return
                  event.preventDefault()
                  target.focus({ preventScroll: true })
                  target.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'instant' : 'smooth' })
                  const tint = 'color-mix(in srgb,var(--orange) 10%,transparent)'
                  const highlight = { backgroundColor: tint, boxShadow: `0 0 0 .4rem ${tint}` }

                  target.animate([highlight, highlight], { duration: 1900 })
                }}
              >
                <CornerUpLeftIcon aria-hidden='true' className='size-[1.02rem] shrink-0' />
                <strong
                  dir='auto'
                  className='max-w-[44%] shrink-0 truncate font-[540] text-copy underline-offset-3 group-hover:underline group-focus-visible:underline'
                >
                  {comment.quote.name ?? m.common_labels_deleted_user()}
                </strong>
                <span dir='auto' className='truncate'>
                  {quotePreview(comment.quote.body)}
                </span>
              </Link>
            ) : (
              <p className='mt-[.23rem] flex min-h-8 items-center gap-[.4rem] text-sm text-muted-foreground'>
                <CornerUpLeftIcon aria-hidden='true' className='size-[1.02rem] shrink-0' />
                {m.blog_original_comment_deleted()}
              </p>
            ))}
          {comment.isDeleted ? (
            <p className='my-[.37rem] text-[1.02rem]/[1.65] text-muted-foreground'>
              {m.blog_comments_this_comment_has_been_deleted()}
            </p>
          ) : (
            <CommentMarkdown
              dir='auto'
              className='my-[.37rem] ml-0 py-0 text-[1.02rem]/[1.65] wrap-anywhere text-[color-mix(in_srgb,var(--foreground)_82%,var(--background))] [&_p]:my-[.37rem] [&_p]:whitespace-pre-wrap'
            >
              {comment.body}
            </CommentMarkdown>
          )}
          <div className='flex items-center gap-4 text-detail font-[480] text-copy max-[801px]:-ml-3 max-[801px]:gap-2 [&>button]:flex [&>button]:min-h-[2.2rem] [&>button]:items-center [&>button]:gap-[.4rem] [&>button]:underline-offset-3 [&>button]:hover:text-foreground [&>button]:hover:underline max-[801px]:[&>button]:min-h-11 max-[801px]:[&>button]:min-w-11 max-[801px]:[&>button]:justify-center [&>button>svg]:size-[1.05rem]'>
            {!comment.isDeleted &&
              (session.data ? (
                <button
                  type='button'
                  className='aria-pressed:[&>svg]:fill-orange aria-pressed:[&>svg]:stroke-orange'
                  aria-label={m.common_like()}
                  aria-describedby={likeDescriptionId}
                  aria-pressed={liked}
                  aria-busy={mutation.isPending}
                  disabled={mutation.isPending}
                  onClick={() => {
                    mutation.mutate({ id: comment.id, isLike: liked ? null : true })
                  }}
                >
                  {heart}
                </button>
              ) : (
                <DialogTrigger
                  handle={signInDialogHandle}
                  aria-label={m.common_like()}
                  aria-describedby={likeDescriptionId}
                >
                  {heart}
                </DialogTrigger>
              ))}
            {!comment.isDeleted &&
              !parent?.isDeleted &&
              (session.data ? (
                <button
                  id={`reply-${comment.id}`}
                  type='button'
                  aria-pressed={replying}
                  onClick={() => {
                    drafts?.select(comment.id)
                  }}
                >
                  {m.blog_comments_reply()}
                </button>
              ) : (
                <DialogTrigger handle={signInDialogHandle}>{m.blog_comments_reply()}</DialogTrigger>
              ))}
            <DropdownMenu>
              <DropdownMenuTrigger
                className='ml-auto aspect-square justify-center'
                aria-label={m.blog_comments_open_menu()}
              >
                <EllipsisIcon aria-hidden='true' />
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() => {
                      void copyLink()
                    }}
                  >
                    <CopyIcon aria-hidden='true' /> {m.blog_comments_copy_link()}
                  </DropdownMenuItem>
                  {canDelete && (
                    <DropdownMenuItem
                      variant='destructive'
                      onClick={() => {
                        setDeleteOpen(true)
                      }}
                    >
                      <TrashIcon aria-hidden='true' /> {m.common_delete()}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            {canDelete && <DeleteComment slug={slug} id={comment.id} open={deleteOpen} onOpenChange={setDeleteOpen} />}
          </div>
        </div>
      </div>
      {!parent && (comment.replyCount > 0 || replying) && (
        <CommentList
          locale={props.locale}
          slug={slug}
          parent={comment}
          highlightedCommentId={highlightedCommentId}
          highlightedReplyId={highlightedReplyId}
        />
      )}
    </div>
  )
}
