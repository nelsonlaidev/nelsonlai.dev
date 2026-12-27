import { screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { CommentList } from '@/features/comments/comment-list'
import { m } from '@/paraglide/messages'

import { renderWithQuery } from '../render-with-query'

const fixture = vi.hoisted(() => ({ state: 'loading' as 'loading' | 'empty' | 'error' }))

vi.mock('@nelsonlaidev/auth/client', () => ({ authClient: { useSession: () => ({ data: null, isPending: false }) } }))
vi.mock('@/lib/orpc-client', async () => {
  const { createTanstackQueryUtils } = await import('@orpc/tanstack-query')
  return {
    orpc: createTanstackQueryUtils({
      comments: {
        list: async () => {
          if (fixture.state === 'loading') return new Promise<never>(() => {})
          if (fixture.state === 'error') throw new Error('Unavailable')

          return { comments: [] }
        },
      },
    }),
  }
})

beforeEach(() => {
  fixture.state = 'loading'
})

describe('Blog comment read states using local query fixtures', () => {
  test('announces loading while comments are pending', () => {
    renderWithQuery(<CommentList slug='local-fixture' />)

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('renders an empty discussion without sample comments', async () => {
    fixture.state = 'empty'
    renderWithQuery(<CommentList slug='local-fixture' />)

    expect(screen.queryByTestId(/^comment-/)).not.toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
  })

  test('announces failures for both comments and nested replies', async () => {
    fixture.state = 'error'
    const view = renderWithQuery(<CommentList slug='local-fixture' />)

    expect(await screen.findByRole('alert')).toHaveTextContent(m.error_failed_to_load_comments())

    view.rerender(
      <CommentList
        slug='local-fixture'
        parent={{ id: 'fixture-parent', replyCount: 1, isDeleted: false, user: null }}
      />,
    )
    expect(await screen.findByRole('alert')).toHaveTextContent(m.error_failed_to_load_replies())
  })
})
