import { MAX_POST_LIKES } from '@nelsonlaidev/api/schema/posts'
import { useReducedMotion } from '@nelsonlaidev/devices/use-reduced-motion'
import { cn } from '@nelsonlaidev/ui/cn'
import { toast } from '@nelsonlaidev/ui/components/toast'
import { ORPCError } from '@orpc/client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useId, useRef, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'

import { QueryErrorMessage } from '@/components/query-error-message'
import { getRequestErrorMessage } from '@/lib/get-request-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

import { invalidatePostStats } from './posts.queries'

export function usePostLike(slug: string) {
  const queryClient = useQueryClient()
  const likesOptions = orpc.posts.likes.queryOptions({ input: { slug } })
  const query = useQuery(likesOptions)

  const [draft, setDraft] = useState(0)
  const [pulse, setPulse] = useState(0)

  const draftRef = useRef(0)

  const reducedMotion = useReducedMotion()

  const mutation = useMutation(
    orpc.posts.like.mutationOptions({
      onMutate: async ({ value }) => {
        await queryClient.cancelQueries({ queryKey: likesOptions.queryKey })

        const previous = queryClient.getQueryData(likesOptions.queryKey)

        if (previous) {
          queryClient.setQueryData(likesOptions.queryKey, {
            likes: previous.likes + value,
            currentUserLikes: previous.currentUserLikes + value,
          })
        }

        draftRef.current = 0
        setDraft(0)

        return previous
      },
      onSuccess: (data) => queryClient.setQueryData(likesOptions.queryKey, data),
      onError: (error, _input, previous) => {
        if (previous) {
          queryClient.setQueryData(likesOptions.queryKey, previous)
        }

        const limited = error instanceof ORPCError && error.code === 'BAD_REQUEST'
        // Another tab may have used the remaining likes since this page loaded.
        if (limited) void queryClient.invalidateQueries({ queryKey: likesOptions.queryKey })

        toast.add({
          type: 'error',
          title: limited ? m.error_like_limit_reached() : getRequestErrorMessage(error, m.error_something_went_wrong()),
        })
      },
      onSettled: () => {
        invalidatePostStats(queryClient)
      },
    }),
  )

  const scheduleSave = useDebouncedCallback((value: number) => {
    mutation.mutate({ slug, value })
  }, 1000)

  useEffect(() => {
    const flush = () => {
      scheduleSave.flush()
    }
    globalThis.addEventListener('pagehide', flush)
    return () => {
      globalThis.removeEventListener('pagehide', flush)
      flush()
    }
  }, [scheduleSave])

  function like() {
    if (!query.data || mutation.isPending) return

    if (query.data.currentUserLikes + draftRef.current >= MAX_POST_LIKES) {
      toast.add({ type: 'error', title: m.error_like_limit_reached() })
      return
    }

    draftRef.current += 1
    setDraft(draftRef.current)
    scheduleSave(draftRef.current)

    if (!reducedMotion) setPulse((value) => value + 1)
  }

  const totalLikes = query.data ? query.data.likes + draft : undefined
  const viewerLikes = Math.min(MAX_POST_LIKES, (query.data?.currentUserLikes ?? 0) + draft)

  return { query, mutation, totalLikes, viewerLikes, pulse, like }
}

type LikeButtonProps = {
  state: ReturnType<typeof usePostLike>
}

export function LikeButton(props: LikeButtonProps) {
  const { state } = props
  const { query, mutation, viewerLikes, pulse, like } = state
  const clipId = useId()
  const heart = 'M12 21S2 15.2 2 8.5C2 3.5 8 1.5 12 6c4-4.5 10-2.5 10 2.5C22 15.2 12 21 12 21Z'

  if (query.isLoadingError) return <QueryErrorMessage query={query} />

  return (
    <div>
      <button
        type='button'
        onClick={like}
        disabled={!query.data || mutation.isPending}
        aria-busy={mutation.isPending}
        aria-disabled={viewerLikes === MAX_POST_LIKES || undefined}
        aria-label={m.blog_like_this_post()}
        data-tip={m.blog_like_this_post()}
        aria-describedby={`${clipId}-status`}
        className='relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-muted [&_svg]:size-[1.32rem]'
      >
        <span className={cn('relative flex', viewerLikes > 0 && 'text-orange')}>
          <svg width='26' height='26' viewBox='0 0 24 24' aria-hidden='true'>
            <defs>
              <clipPath id={clipId}>
                <path d={heart} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`}>
              <g
                style={{ transform: `translateY(${[24, 15, 10, 2][viewerLikes]}px)` }}
                className='transition-transform duration-400 ease-out motion-reduce:transition-none'
              >
                <path
                  key={pulse}
                  d='M-12 0Q-6-2 0 0T12 0T24 0T36 0V30H-12Z'
                  fill='currentColor'
                  className={cn('motion-reduce:animate-none', pulse > 0 && 'animate-like-settle')}
                />
              </g>
            </g>
            <path d={heart} fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinejoin='round' />
          </svg>
          {pulse > 0 && (
            <span key={pulse} aria-hidden='true' className='pointer-events-none absolute inset-0 motion-reduce:hidden'>
              <i className='absolute top-1.75 left-0.75 size-1 animate-like-bubble rounded-full border border-signal-ink opacity-0' />
              <i className='absolute top-0.75 left-3.25 size-1 animate-like-bubble rounded-full border border-signal-ink opacity-0 delay-50' />
              <i className='absolute top-2.25 left-5.5 size-1 animate-like-bubble rounded-full border border-signal-ink opacity-0 delay-100' />
              {viewerLikes === MAX_POST_LIKES && (
                <b className='absolute -inset-1 animate-like-ripple rounded-full border border-signal-ink' />
              )}
            </span>
          )}
        </span>
      </button>
      <span id={`${clipId}-status`} aria-live='polite' aria-atomic='true' className='sr-only'>
        {viewerLikes} / {MAX_POST_LIKES}
      </span>
    </div>
  )
}
