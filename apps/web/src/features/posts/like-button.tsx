import { toast } from '@detent/ui/components/toast'
import { css } from '@detent/ui/css'
import { ORPCError } from '@orpc/client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useId, useRef, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'

import { QueryErrorMessage } from '@/components/query-error-message'
import { useReducedMotion } from '@/hooks/use-reduced-motion'
import { getMutationErrorMessage } from '@/lib/get-mutation-error-message'
import { orpc } from '@/lib/orpc-client'
import { m } from '@/paraglide/messages'

const bubble = css.raw({
  position: 'absolute',
  borderColor: 'signal-ink',
  borderRadius: 'full',
  borderWidth: '1px',
  boxSize: '1',
  opacity: 0,
  animationDuration: '[650ms]',
  animationName: '[like-bubble]',
  animationTimingFunction: '[ease-out]',
})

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

        toast.add({
          type: 'error',
          title:
            error instanceof ORPCError && error.code === 'BAD_REQUEST'
              ? m.error_like_limit_reached()
              : getMutationErrorMessage(error, m.error_something_went_wrong()),
        })
      },
      onSettled: () => {
        void queryClient.invalidateQueries({ queryKey: orpc.posts.stats.key() })
        void queryClient.invalidateQueries({ queryKey: orpc.posts.totals.key() })
      },
    }),
  )

  const scheduleSave = useDebouncedCallback((value: number) => {
    mutation.mutate({ slug, value })
  }, 1000)

  useEffect(
    () => () => {
      scheduleSave.flush()
    },
    [scheduleSave],
  )

  function like() {
    if (!query.data || mutation.isPending) return

    if (query.data.currentUserLikes + draftRef.current >= 3) {
      toast.add({ type: 'error', title: m.error_like_limit_reached() })
      return
    }

    draftRef.current += 1
    setDraft(draftRef.current)
    scheduleSave(draftRef.current)

    if (!reducedMotion) setPulse((value) => value + 1)
  }

  return { query, mutation, draft, pulse, like }
}

type LikeButtonProps = {
  state: ReturnType<typeof usePostLike>
}

export function LikeButton(props: LikeButtonProps) {
  const { state } = props
  const { query, mutation, draft, pulse, like } = state
  const clipId = useId()
  const count = Math.min(3, (query.data?.currentUserLikes ?? 0) + draft)
  const heart = 'M12 21S2 15.2 2 8.5C2 3.5 8 1.5 12 6c4-4.5 10-2.5 10 2.5C22 15.2 12 21 12 21Z'

  if (query.isLoadingError) return <QueryErrorMessage query={query} />

  return (
    <div>
      <button
        type='button'
        onClick={() => {
          like()
        }}
        disabled={!query.data || mutation.isPending}
        aria-busy={mutation.isPending}
        aria-disabled={count === 3 || undefined}
        aria-label={m.blog_like_this_post()}
        data-tip={m.blog_like_this_post()}
        aria-describedby={`${clipId}-status`}
        className={css({
          display: 'inline-flex',
          position: 'relative',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 'lg',
          minWidth: '11',
          minHeight: '11',
          _hover: { backgroundColor: 'muted' },
          '& svg': { boxSize: '[1.32rem]' },
        })}
      >
        <span className={css({ display: 'flex', position: 'relative' }, count > 0 && { color: 'var(--orange)' })}>
          <svg width='26' height='26' viewBox='0 0 24 24' aria-hidden='true'>
            <defs>
              <clipPath id={clipId}>
                <path d={heart} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`}>
              <g
                style={{ transform: `translateY(${[24, 15, 10, 2][count]}px)` }}
                className={css({
                  transitionDuration: '[400ms]',
                  transitionProperty: 'transform, translate, scale, rotate',
                  transitionTimingFunction: 'out',
                  _motionReduce: { transitionProperty: 'none' },
                })}
              >
                <path
                  key={pulse}
                  d='M-12 0Q-6-2 0 0T12 0T24 0T36 0V30H-12Z'
                  fill='currentColor'
                  className={css({ _motionReduce: { animation: '[none]' } }, pulse > 0 && { animation: 'like-settle' })}
                />
              </g>
            </g>
            <path d={heart} fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinejoin='round' />
          </svg>
          {pulse > 0 && (
            <span
              key={pulse}
              aria-hidden='true'
              className={css({
                inset: '0',
                position: 'absolute',
                pointerEvents: 'none',
                _motionReduce: { display: 'none' },
              })}
            >
              <i className={css(bubble, { left: '0.75', top: '1.75' })} />
              <i className={css(bubble, { left: '3.25', top: '0.75', animationDelay: '[50ms]' })} />
              <i className={css(bubble, { left: '5.5', top: '2.25', animationDelay: '[100ms]' })} />
              {count === 3 && (
                <b
                  className={css({
                    inset: '-1',
                    position: 'absolute',
                    borderColor: 'signal-ink',
                    borderRadius: 'full',
                    borderWidth: '1px',
                    animation: 'like-ripple',
                  })}
                />
              )}
            </span>
          )}
        </span>
      </button>
      <span id={`${clipId}-status`} aria-live='polite' aria-atomic='true' className={css({ srOnly: true })}>
        {count} / 3
      </span>
    </div>
  )
}
