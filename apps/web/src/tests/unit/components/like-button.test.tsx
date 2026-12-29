import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { LikeButton, usePostLike } from '@/features/posts/like-button'
import { m } from '@/paraglide/messages'

type CounterProps = {
  value: number
}

type ToastOptions = {
  type: string
  title: string
}

const fixture = vi.hoisted(() => ({
  data: { likes: 12, currentUserLikes: 0 },
  load: vi.fn<
    () => Promise<{
      likes: number
      currentUserLikes: number
    }>
  >(),
  save: vi.fn<
    (input: CounterProps) => Promise<{
      likes: number
      currentUserLikes: number
    }>
  >(),
  toast: vi.fn<(input: ToastOptions) => void>(),
}))

vi.mock('motion/react', () => ({ useReducedMotion: () => true }))
vi.mock('@nelsonlaidev/ui/components/toast', () => ({ toast: { add: fixture.toast } }))

vi.mock('@/lib/orpc-client', () => ({
  orpc: {
    admin: { stats: { key: () => ['admin', 'stats'] } },
    posts: {
      stats: { key: () => ['posts', 'stats'] },
      popular: { key: () => ['posts', 'popular'] },
      totals: { key: () => ['posts', 'totals'] },
      likes: { queryOptions: () => ({ queryKey: ['posts', 'likes'], queryFn: fixture.load }) },
      like: { mutationOptions: (options: object) => ({ ...options, mutationFn: fixture.save }) },
    },
  },
}))

function ArticleLikes() {
  const state = usePostLike('test-article')

  return (
    <>
      <LikeButton state={state} />
      <LikeButton state={state} />
      {state.totalLikes !== undefined && <output>{state.totalLikes}</output>}
    </>
  )
}

function requiredButton(buttons: HTMLElement[], index: number) {
  const button = buttons[index]
  if (!button) throw new Error('Expected a Like control')
  return button
}

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

  render(
    <QueryClientProvider client={client}>
      <ArticleLikes />
    </QueryClientProvider>,
  )

  return client
}

afterEach(() => {
  vi.useRealTimers()
})

async function flushLikes() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1001)
  })
  vi.useRealTimers()
}

beforeEach(() => {
  fixture.data = { likes: 12, currentUserLikes: 0 }
  fixture.toast.mockReset()
  fixture.load.mockReset().mockResolvedValue(fixture.data)
  fixture.save.mockReset().mockImplementation(async (input: CounterProps) => {
    fixture.data = {
      likes: fixture.data.likes + input.value,
      currentUserLikes: fixture.data.currentUserLikes + input.value,
    }
    fixture.load.mockResolvedValue(fixture.data)
    await Promise.resolve()
    return fixture.data
  })
})

describe('article Like integration with safe query fixtures', () => {
  test('shares drafts across controls, batches three contributions, and blocks a fourth', async () => {
    setup()
    const buttons = screen.getAllByRole('button', { name: m.blog_like_this_post() })
    await waitFor(() => {
      expect(buttons[0]).toBeEnabled()
    })

    vi.useFakeTimers()
    fireEvent.click(requiredButton(buttons, 0))
    fireEvent.click(requiredButton(buttons, 1))
    fireEvent.click(requiredButton(buttons, 0))

    expect(screen.getAllByText('3 / 3')).toHaveLength(2)
    expect(screen.getByText('15')).toBeInTheDocument()

    fireEvent.click(requiredButton(buttons, 1))
    expect(fixture.toast).toHaveBeenCalledWith({ type: 'error', title: m.error_like_limit_reached() })

    await flushLikes()
    expect(fixture.save).toHaveBeenCalledWith({ slug: 'test-article', value: 3 }, expect.anything())
    await waitFor(() => {
      expect(buttons[0]).toHaveAttribute('aria-disabled', 'true')
    })
    expect(screen.getByText('15')).toBeInTheDocument()
  })

  test('flushes a pending contribution on pagehide only once', async () => {
    setup()
    const button = requiredButton(screen.getAllByRole('button', { name: m.blog_like_this_post() }), 0)
    await waitFor(() => {
      expect(button).toBeEnabled()
    })
    fireEvent.click(button)
    fireEvent(globalThis.window, new Event('pagehide'))
    await waitFor(() => {
      expect(fixture.save).toHaveBeenCalledOnce()
    })
    expect(fixture.save).toHaveBeenCalledWith({ slug: 'test-article', value: 1 }, expect.anything())
  })

  test('rolls optimistic totals back after a failed request and permits retry', async () => {
    fixture.save.mockRejectedValue(new Error('fixture failure'))
    setup()
    const button = requiredButton(screen.getAllByRole('button', { name: m.blog_like_this_post() }), 0)
    await waitFor(() => {
      expect(button).toBeEnabled()
    })

    vi.useFakeTimers()
    fireEvent.click(button)
    expect(screen.getByText('13')).toBeInTheDocument()

    await flushLikes()
    expect(fixture.toast).toHaveBeenCalledWith({ type: 'error', title: m.error_something_went_wrong() })
    await waitFor(() => {
      expect(screen.getByText('12')).toBeInTheDocument()
    })
    expect(screen.getAllByText('0 / 3')).toHaveLength(2)
    expect(button).toBeEnabled()
  })

  test('shows loading and fetch errors without enabling writes', async () => {
    const deferred = Promise.withResolvers<never>()
    fixture.load.mockReturnValue(deferred.promise)

    setup()
    const buttons = screen.getAllByRole('button', { name: m.blog_like_this_post() })
    expect(buttons.every((button) => button.hasAttribute('disabled'))).toBe(true)

    act(() => {
      deferred.reject(new Error('fixture unavailable'))
    })

    await waitFor(() => {
      expect(screen.getAllByText(m.common_error())).toHaveLength(2)
    })
    expect(fixture.save).not.toHaveBeenCalled()
  })

  test('keeps both controls disabled while a contribution is being saved', async () => {
    fixture.save.mockImplementation(async () => new Promise(() => {}))
    setup()
    const buttons = screen.getAllByRole('button', { name: m.blog_like_this_post() })
    await waitFor(() => {
      expect(buttons[0]).toBeEnabled()
    })

    vi.useFakeTimers()
    fireEvent.click(requiredButton(buttons, 0))
    await flushLikes()
    expect(buttons.every((button) => button.hasAttribute('disabled'))).toBe(true)

    fireEvent.click(requiredButton(buttons, 1))
    expect(fixture.save).toHaveBeenCalledTimes(1)
  })
})
