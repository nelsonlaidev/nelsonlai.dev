import { COMMENT_MAX_LENGTH } from '@nelsonlaidev/api/schema/comments'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { CommentComposer } from '@/features/comments/comment-composer'
import { m } from '@/paraglide/messages'

const fixture = vi.hoisted(() => ({
  signedIn: false,
  pending: false,
  create: vi.fn<() => Promise<void>>(),
}))

vi.mock('@nelsonlaidev/auth/client', () => ({
  authClient: {
    useSession: () => ({
      data: fixture.signedIn ? { user: { id: 'local-fixture', name: 'Reader' } } : null,
      isPending: fixture.pending,
    }),
  },
}))

vi.mock('@nelsonlaidev/ui/components/toast', () => ({ toast: { add: vi.fn<(options: unknown) => void>() } }))

vi.mock('@/lib/orpc-client', () => ({
  orpc: {
    admin: { key: () => ['admin'] },
    comments: {
      list: { key: () => ['comments', 'list'] },
      counts: { key: () => ['comments', 'counts'] },
      create: {
        mutationKey: () => ['comments', 'create'],
        mutationOptions: (options: object) => ({ ...options, mutationFn: fixture.create }),
      },
    },
  },
}))

function setup(props: Partial<React.ComponentProps<typeof CommentComposer>> = {}) {
  const client = new QueryClient()

  render(
    <QueryClientProvider client={client}>
      <CommentComposer slug='local-fixture' {...props} />
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  fixture.signedIn = false
  fixture.pending = false
  fixture.create.mockReset()
})

describe('Blog comment composer with local session fixtures', () => {
  test('prompts signed-out readers to sign in before editing', () => {
    setup()

    expect(screen.getByRole('textbox')).toBeDisabled()
    expect(screen.getByRole('button', { name: m.common_sign_in() })).toBeEnabled()
    expect(screen.queryByRole('button', { name: m.blog_comments_send_comment() })).not.toBeInTheDocument()
    expect(fixture.create).not.toHaveBeenCalled()
  })

  test('keeps the composer inaccessible while session resolution is pending', () => {
    fixture.pending = true
    setup()

    expect(screen.getByText(m.common_aria_labels_loading())).toHaveAttribute('role', 'status')
    expect(screen.queryByRole('button', { name: m.common_sign_in() })).not.toBeInTheDocument()
  })

  test('enables submission of a non-empty Markdown draft without displaying a preview', () => {
    fixture.signedIn = true
    setup()

    expect(screen.getByRole('textbox')).toBeEnabled()
    expect(screen.getByRole('button', { name: m.blog_comments_send_comment() })).toBeDisabled()

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '**Local preview**' } })
    expect(screen.getByRole('button', { name: m.blog_comments_send_comment() })).toBeEnabled()

    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveValue('**Local preview**')
    expect(fixture.create).not.toHaveBeenCalled()
  })
})

test('rejects an oversized draft even when the browser bypasses maxLength', async () => {
  fixture.signedIn = true
  setup()

  const editor = screen.getByRole('textbox')
  fireEvent.change(editor, { target: { value: 'a'.repeat(COMMENT_MAX_LENGTH + 1) } })
  fireEvent.click(screen.getByRole('button', { name: m.blog_comments_send_comment() }))

  await waitFor(() => {
    expect(editor).toHaveAttribute('aria-invalid', 'true')
  })
  expect(fixture.create).not.toHaveBeenCalled()
})

test('successful submission clears the draft and undo history', async () => {
  fixture.signedIn = true
  fixture.create.mockResolvedValue()
  setup()

  const editor = screen.getByRole('textbox')
  fireEvent.change(editor, { target: { value: 'Draft' } })
  fireEvent.keyDown(editor, { key: 'b', code: 'KeyB', ctrlKey: true })
  fireEvent.click(screen.getByRole('button', { name: m.blog_comments_send_comment() }))

  await waitFor(() => {
    expect(screen.getByRole('textbox')).toHaveValue('')
  })
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'z', code: 'KeyZ', ctrlKey: true })
  expect(screen.getByRole('textbox')).toHaveValue('')
  expect(fixture.create).toHaveBeenCalledOnce()
})
