import type { Comment } from './types'

import { authClient } from '@detent/auth/client'
import { Badge } from '@detent/ui/components/badge'
import { DialogTrigger } from '@detent/ui/components/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@detent/ui/components/dropdown-menu'
import { toast } from '@detent/ui/components/toast'
import { css, cx } from '@detent/ui/css'
import NumberFlow from '@number-flow/react'
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CopyIcon, CornerUpLeftIcon, EllipsisIcon, HeartIcon, TrashIcon } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { use, useEffect, useId, useRef, useState } from 'react'

import { copyText } from '@/components/clipboard'
import { InfiniteQueryPagination } from '@/components/infinite-query-pagination'
import { LoadingStatus } from '@/components/loading-status'
import { UserAvatar } from '@/components/user-avatar'
import { signInDialogHandle } from '@/features/auth/sign-in-dialog'
import { useFormattedDate } from '@/hooks/use-formatted-date'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { CommentComposer } from './comment-composer'
import { CommentMarkdown } from './comment-markdown'
import { commentListInfiniteOptions, commentListKey } from './comments.queries'
import { DeleteComment } from './delete-comment'
import { ReplyDraftContext } from './reply-drafts'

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
  slug: string
  parent?: Pick<Comment, 'id' | 'isDeleted' | 'replyCount' | 'user'>
  highlightedCommentId?: string
  highlightedReplyId?: string
}

export function CommentList(props: CommentListProps) {
  const { slug, parent, highlightedCommentId, highlightedReplyId } = props
  const drafts = use(ReplyDraftContext)
  const parentId = parent?.id
  const session = authClient.useSession()
  const options = commentListInfiniteOptions(
    {
      slug,
      sort: parent ? 'oldest' : 'newest',
      parentId,
      highlightedCommentId: parentId ? highlightedReplyId : highlightedCommentId,
    },
    session.data?.user.id,
  )
  const query = useInfiniteQuery({
    ...options,
    enabled: !session.isPending && (!parent || parent.replyCount > 0),
  })

  const comments = query.data?.pages.flatMap((page) => page.comments) ?? []
  const activeId = drafts?.active?.id
  const recipient = parent && (activeId === parent.id ? parent : comments.find((reply) => reply.id === activeId))

  return (
    <div
      data-replies={parent ? '' : undefined}
      className={
        parent
          ? css({
              borderLeftWidth: '1px',
              marginLeft: '[1.2rem]',
              marginTop: '[.85rem]',
              paddingLeft: '[2.15rem]',
              '& > :where(:not(:last-child))': { marginBlockEnd: '[1.2rem]' },
              '@media (width < 561px)': { marginLeft: '4', paddingLeft: '4' },
            })
          : css({ marginTop: '[1.9rem]' })
      }
    >
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          slug={slug}
          parent={parent}
          highlightedCommentId={highlightedCommentId}
          highlightedReplyId={highlightedReplyId}
        />
      ))}
      {(!parent || parent.replyCount > 0) && (query.isPending || query.isFetchingNextPage) && <LoadingStatus />}
      {(query.hasNextPage || query.isError) && (
        <InfiniteQueryPagination
          query={query}
          errorMessage={parent ? m.error_failed_to_load_replies() : m.error_failed_to_load_comments()}
          errorClassName={css({
            paddingBlock: '6',
            color: 'muted-foreground',
            fontSize: 'sm',
            lineHeight: 'sm',
            textAlign: 'center',
            '& > :where(:not(:last-child))': { marginBlockEnd: '4' },
          })}
        />
      )}
      {parent && !parent.isDeleted && recipient && !recipient.isDeleted && (
        <CommentComposer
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
  const [optimisticVote, setOptimisticVote] = useState<boolean>()
  const liked = optimisticVote ?? comment.liked
  const likeCount = comment.likeCount + Number(liked) - Number(comment.liked)

  const mutation = useMutation(
    orpc.comments.vote.mutationOptions({
      onMutate: (input) => {
        setOptimisticVote(input.isLike === true)
      },
      onError: (error) => {
        setOptimisticVote(undefined)
        toast.add({ type: 'error', title: getMutationErrorMessage(error, m.error_something_went_wrong()) })
      },
      onSettled: async () => {
        await queryClient.invalidateQueries({ queryKey: commentListKey(slug) })
        setOptimisticVote(undefined)
      },
    }),
  )

  useEffect(() => {
    if (highlighted) {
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
    url.search = ''
    url.searchParams.set('comment', comment.parentId ?? comment.id)
    if (comment.parentId) url.searchParams.set('reply', comment.id)
    await copyText(url.href, m.success_link_copied())
  }

  const heart = (
    <>
      <span className={css({ srOnly: true })} id={likeDescriptionId}>
        {m.admin_dashboard_stats_likes()} {likeCount}
      </span>
      <HeartIcon aria-hidden='true' />
      {likeCount > 0 && <NumberFlow value={likeCount} />}
    </>
  )

  return (
    <div className={parent ? undefined : css({ borderTopWidth: '1px', paddingBlock: '[1.65rem]' })}>
      <div
        ref={elementRef}
        id={`comment-${comment.id}`}
        tabIndex={-1}
        data-testid={`comment-${comment.id}`}
        className={css({
          display: 'grid',
          alignItems: 'flex-start',
          columnGap: '[.95rem]',
          gridTemplateColumns: '2.4rem minmax(0, 1fr)',
          outlineOffset: '[.4rem]',
          borderRadius: 'xl',
          scrollMarginTop: '6',
          _focus: { backgroundColor: 'signal/5' },
          ':where([data-replies]) &': { columnGap: '[.78rem]', gridTemplateColumns: '2rem minmax(0, 1fr)' },
          '@media (width < 561px)': { columnGap: '[.68rem]', gridTemplateColumns: '2rem minmax(0, 1fr)' },
        })}
      >
        <UserAvatar
          aria-hidden='true'
          id={comment.user?.id}
          name={userName}
          avatarSeed={comment.user?.avatarSeed}
          author={comment.user?.role === 'admin'}
          className={css({ aspectRatio: 'square', borderRadius: 'control', boxSize: 'auto', width: 'full' })}
        />
        <div className={css({ minWidth: '0' })}>
          <div
            className={css({
              display: 'flex',
              alignItems: 'center',
              columnGap: '[.6rem]',
              rowGap: '1',
              minHeight: '[1.6rem]',
              flexWrap: 'wrap',
            })}
          >
            <strong dir='auto' className={css({ fontWeight: '[580]', overflowWrap: 'anywhere' })}>
              {userName}
            </strong>
            {comment.user?.role === 'admin' && (
              <span
                className={css({
                  display: 'flex',
                  gap: '[.38rem]',
                  alignItems: 'center',
                  fontSize: '[.83rem]',
                  fontWeight: '[530]',
                  _before: { borderRadius: 'xs', boxSize: '[.45rem]', backgroundColor: 'var(--orange)', content: '""' },
                })}
              >
                {m.blog_comments_author()}
              </span>
            )}
            <time
              dateTime={comment.createdAt.toISOString()}
              className={css({
                color: 'muted-foreground',
                fontFamily: 'mono',
                fontSize: '[.81rem]',
                letterSpacing: 'tight',
                lineHeight: 'normal',
                '@media (width < 561px)': { flexBasis: 'full', fontSize: '[.8rem]' },
              })}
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
                className={cx(
                  'group',
                  css({
                    display: 'flex',
                    gap: '[.4rem]',
                    alignItems: 'center',
                    maxWidth: 'full',
                    minWidth: '0',
                    minHeight: '8',
                    marginTop: '[.23rem]',
                    color: 'muted-foreground',
                    fontSize: 'sm',
                    lineHeight: 'control',
                    _pointerCoarse: { minHeight: '11' },
                  }),
                )}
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
                <CornerUpLeftIcon aria-hidden='true' className={css({ flexShrink: '0', boxSize: '[1.02rem]' })} />
                <strong
                  dir='auto'
                  className={css({
                    flexShrink: '0',
                    maxWidth: '[44%]',
                    color: 'copy',
                    fontWeight: '[540]',
                    textUnderlineOffset: '3px',
                    truncate: true,
                    _groupHover: { textDecorationLine: 'underline' },
                    ':where(.group):focus-visible &': { textDecorationLine: 'underline' },
                  })}
                >
                  {comment.quote.name ?? m.common_labels_deleted_user()}
                </strong>
                <span dir='auto' className={css({ truncate: true })}>
                  {quotePreview(comment.quote.body)}
                </span>
              </Link>
            ) : (
              <p
                className={css({
                  display: 'flex',
                  gap: '[.4rem]',
                  alignItems: 'center',
                  minHeight: '8',
                  marginTop: '[.23rem]',
                  color: 'muted-foreground',
                  fontSize: 'sm',
                  lineHeight: 'sm',
                })}
              >
                <CornerUpLeftIcon aria-hidden='true' className={css({ flexShrink: '0', boxSize: '[1.02rem]' })} />
                {m.blog_original_comment_deleted()}
              </p>
            ))}
          {comment.isDeleted ? (
            <p
              className={css({
                marginBlock: '[.37rem]',
                color: 'muted-foreground',
                fontSize: '[1.02rem]',
                lineHeight: '[1.65]',
              })}
            >
              {m.blog_comments_this_comment_has_been_deleted()}
            </p>
          ) : (
            <CommentMarkdown
              dir='auto'
              className={css({
                marginBlock: '[.37rem]',
                marginLeft: '0',
                paddingBlock: '0',
                color: '[color-mix(in srgb, {colors.foreground} 82%, {colors.background})]',
                fontSize: '[1.02rem]',
                lineHeight: '[1.65]',
                overflowWrap: 'anywhere',
                '& p': { marginBlock: '[.37rem]', whiteSpace: 'pre-wrap' },
              })}
            >
              {comment.body}
            </CommentMarkdown>
          )}
          <div
            className={css({
              display: 'flex',
              gap: '4',
              alignItems: 'center',
              color: 'copy',
              fontSize: '[.9rem]',
              fontWeight: '[480]',
              _mobile: {
                gap: '2',
                marginLeft: '-3',
                '& > button': { justifyContent: 'center', minWidth: '11', minHeight: '11' },
              },
              '& > button': {
                display: 'flex',
                gap: '[.4rem]',
                alignItems: 'center',
                minHeight: '[2.2rem]',
                textUnderlineOffset: '3px',
              },
              '@media (hover: hover)': { '& > button:hover': { color: 'foreground', textDecorationLine: 'underline' } },
              '& > button > svg': { boxSize: '[1.05rem]' },
            })}
          >
            {!comment.isDeleted &&
              (session.data ? (
                <button
                  type='button'
                  className={css({ '&[aria-pressed=true] > svg': { fill: 'var(--orange)', stroke: 'var(--orange)' } })}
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
                    drafts?.select(comment.id, comment.parentId)
                  }}
                >
                  {m.blog_comments_reply()}
                </button>
              ) : (
                <DialogTrigger handle={signInDialogHandle}>{m.blog_comments_reply()}</DialogTrigger>
              ))}
            <DropdownMenu>
              <DropdownMenuTrigger
                className={css({ justifyContent: 'center', aspectRatio: 'square', marginLeft: 'auto' })}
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
          slug={slug}
          parent={comment}
          highlightedCommentId={highlightedCommentId}
          highlightedReplyId={highlightedReplyId}
        />
      )}
    </div>
  )
}
