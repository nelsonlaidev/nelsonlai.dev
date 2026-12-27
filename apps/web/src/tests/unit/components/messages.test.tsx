import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Messages } from '@/features/guestbook/messages'
import { m } from '@/paraglide/messages'

import { renderWithQuery } from '../render-with-query'

const fixture = vi.hoisted(() => ({
  state: 'loading',
  viewer: 'other',
  next: vi.fn<() => void>(),
  retry: vi.fn<() => void>(),
  more: false,
}))

vi.mock('@/features/guestbook/message-board', () => ({ MessageBoard: () => null }))
vi.mock('@nelsonlaidev/auth/client', () => ({
  authClient: { useSession: () => ({ data: { user: { id: fixture.viewer } } }) },
}))
vi.mock('@/lib/orpc-client', async () => {
  const { createTanstackQueryUtils } = await import('@orpc/tanstack-query')

  return {
    orpc: createTanstackQueryUtils({
      guestbook: {
        visitors: vi
          .fn<() => Promise<{ items: never[]; page: number; pages: number }>>()
          .mockResolvedValue({ items: [], page: 0, pages: 1 }),
        list: async (input: { cursor?: unknown }) => {
          if (fixture.state === 'loading') return new Promise<never>(() => {})
          if (fixture.state === 'error') {
            fixture.retry()
            throw new Error('Unavailable')
          }
          if (input.cursor) fixture.next()

          return {
            messages:
              fixture.state === 'empty'
                ? []
                : [
                    {
                      id: 'fixture',
                      body: 'A safe local thought\nAnother line',
                      userId: 'local-author',
                      user: { id: 'local-author', name: 'Local diver', avatarSeed: null, role: 'user' },
                      likeCount: 0,
                      viewerOwnsMessage: fixture.viewer === 'local-author',
                      viewerHasLiked: false,
                      reply: null,
                      visitorPage: 0,
                      createdAt: new Date('2026-01-01'),
                    },
                  ],
            nextCursor: fixture.more && !input.cursor ? { id: 'next' } : undefined,
          }
        },
        like: vi.fn<() => Promise<null>>().mockResolvedValue(null),
        reply: vi.fn<() => Promise<null>>().mockResolvedValue(null),
      },
    }),
  }
})

vi.mock('@/hooks/use-formatted-date', () => ({ useFormattedDate: () => 'January 1, 2026' }))
vi.mock('@/components/user-avatar', () => ({ UserAvatar: () => null }))

vi.mock('@/features/guestbook/delete-button', () => ({
  DeleteButton: () => <button type='button'>Delete fixture</button>,
}))

beforeEach(() => {
  fixture.viewer = 'other'
  for (const name of ['IntersectionObserver', 'ResizeObserver']) {
    vi.stubGlobal(
      name,
      class {
        observe() {}
        disconnect() {}
      },
    )
  }
  fixture.state = 'loading'
  fixture.more = false
  fixture.next.mockReset()
  fixture.retry.mockReset()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Guestbook read states with local query fixtures', () => {
  test('provides a loading status for pending reads', () => {
    renderWithQuery(<Messages title='Guestbook' />)

    expect(screen.getByText(m.common_aria_labels_loading())).toHaveAttribute('role', 'status')
    expect(screen.queryByText(m.guestbook_no_messages())).not.toBeInTheDocument()
  })

  test('shows an honest empty state', async () => {
    fixture.state = 'empty'
    renderWithQuery(<Messages title='Guestbook' />)

    expect(await screen.findByText(m.guestbook_no_messages())).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  test('announces failure and supports retry', async () => {
    fixture.state = 'error'
    renderWithQuery(<Messages title='Guestbook' />)

    expect(await screen.findByRole('alert')).toHaveTextContent(m.error_failed_to_load_messages())

    fireEvent.click(screen.getByRole('button', { name: m.common_retry() }))
    await waitFor(() => {
      expect(fixture.retry).toHaveBeenCalledTimes(2)
    })
  })

  test('shows author delete only for the signed-in author', async () => {
    fixture.state = 'success'
    const view = renderWithQuery(<Messages title='Guestbook' />)

    expect(await screen.findByRole('article')).toHaveTextContent('A safe local thought')
    expect(view.container.querySelector('time')).toHaveAttribute('datetime', '2026-01-01T00:00:00.000Z')
    expect(screen.queryByRole('button', { name: 'Delete fixture' })).not.toBeInTheDocument()

    fixture.viewer = 'local-author'
    view.rerender(<Messages title='Guestbook' />)
    expect(await screen.findByRole('button', { name: 'Delete fixture' })).toBeInTheDocument()
  })

  test('provides keyboard-accessible pagination as well as the observer', async () => {
    fixture.state = 'empty'
    fixture.more = true

    renderWithQuery(<Messages title='Guestbook' />)
    fireEvent.click(await screen.findByRole('button', { name: m.common_load_more() }))
    await waitFor(() => {
      expect(fixture.next).toHaveBeenCalledOnce()
    })
  })
})
