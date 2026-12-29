import en from '@messages/en.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { ActiveSessions } from '@/features/account/active-sessions'
import { NotificationSettings } from '@/features/account/notification-settings'
import { AdminDirectory } from '@/features/admin/admin-directory'
import { m } from '@/paraglide/messages'
import { setLocale } from '@/paraglide/runtime'

import { renderWithQuery as setup } from '../render-with-query'

type MockLinkProps = {
  children: React.ReactNode
  to: string
}

const fixture = vi.hoisted(() => ({
  users: vi.fn<() => Promise<object>>(),
  totals: vi.fn<() => Promise<object>>(),
  locations: vi.fn<() => Promise<object>>(),
  comments: vi.fn<() => Promise<object>>(),
  sessions: vi.fn<() => Promise<object[]>>(),
  preference: vi.fn<
    () => Promise<{
      commentRepliesEnabled: boolean
    }>
  >(),
  mutate: vi.fn<(input: unknown) => Promise<unknown>>(),
}))

vi.mock('@tanstack/react-router', () => ({
  Link: (props: MockLinkProps) => <a href={props.to}>{props.children}</a>,
  useHydrated: () => true,
  useRouter: () => ({ invalidate: vi.fn<() => Promise<void>>() }),
}))

vi.mock('@nelsonlaidev/auth/client', () => ({
  authClient: { useSession: () => ({ refetch: vi.fn<() => Promise<void>>() }) },
}))

vi.mock('@/features/posts/posts.functions', () => ({ getPosts: () => [] }))

const totals = { all: 0, middle: 0, flagged: 0, days: [], totalCount: 0 }

function query(key: string, queryFn: () => Promise<unknown>) {
  return {
    key: () => [key],
    queryOptions: (options: object = {}) => ({ queryKey: [key], queryFn, ...options }),
  }
}

vi.mock('@/lib/orpc-client', () => {
  const mutation = { mutationOptions: (options: object) => ({ ...options, mutationFn: fixture.mutate }) }

  return {
    orpc: {
      admin: {
        user: {
          totals: query('userTotals', fixture.totals),
          list: query('users', fixture.users),
        },
        comment: {
          totals: query('commentTotals', fixture.totals),
          list: query('comments', fixture.comments),
        },
      },
      account: {
        listSessions: query('sessions', fixture.sessions),
        sessionLocations: query('locations', fixture.locations),
        revokeSession: mutation,
      },
      notifications: { getEmailPreferences: query('preference', fixture.preference), setEmailPreferences: mutation },
    },
  }
})

afterEach(async () => {
  await setLocale('en', { reload: false })
})

beforeEach(async () => {
  await setLocale('en', { reload: false })
  vi.resetAllMocks()

  fixture.totals.mockResolvedValue(totals)
  fixture.locations.mockResolvedValue({})
  fixture.users.mockResolvedValue({ ...totals, users: [], pageCount: 0 })
  fixture.comments.mockResolvedValue({ ...totals, comments: [], pageCount: 0 })
  fixture.sessions.mockResolvedValue([])
  fixture.preference.mockResolvedValue({ commentRepliesEnabled: true })
})

describe('Account and admin presentation with isolated API fixtures', () => {
  test('disables forward pagination for an empty users table', async () => {
    setup(<AdminDirectory users search={{}} />)

    expect(await screen.findByText(en.admin_users_table_empty)).toBeInTheDocument()
    expect(screen.getByRole('table', { name: en.common_labels_users })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: en.admin_pagination_go_to_next_page })).toBeDisabled()
  })

  test('localizes the empty users table in Traditional Chinese', async () => {
    await setLocale('zh-TW', { reload: false })
    setup(<AdminDirectory users search={{}} />)
    expect(await screen.findByText(zhTW.admin_users_table_empty)).toBeInTheDocument()

    expect(screen.getByRole('table', { name: zhTW.common_labels_users })).toBeInTheDocument()
  })

  test('announces admin loading while no rows are available', () => {
    fixture.users.mockReturnValue(new Promise(() => {}))
    setup(<AdminDirectory users search={{}} />)

    expect(screen.getByRole('status')).toHaveTextContent(m.common_aria_labels_loading())
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  test('announces an admin request error', async () => {
    fixture.comments.mockRejectedValue(new Error('Local fixture failure'))
    setup(<AdminDirectory users={false} search={{}} />)

    expect(await screen.findByRole('alert')).toHaveTextContent(m.error_failed_to_fetch_comments_data())
  })

  test('retains comment bodies and links in the comments table', async () => {
    fixture.comments.mockResolvedValue({
      ...totals,
      comments: [
        {
          id: 'fixture-comment',
          userId: null,
          parentId: null,
          body: 'Local fixture body',
          postSlug: 'example',
          createdAt: new Date('2026-01-01'),
          user: null,
        },
      ],
      pageCount: 1,
    })

    setup(<AdminDirectory users={false} search={{}} />)

    expect(await screen.findByText('Local fixture body')).toBeInTheDocument()
    expect(screen.getByText(en.common_labels_deleted_user)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'example' })).toBeInTheDocument()
  })

  test('empty sessions never offers a revoke action', async () => {
    setup(<ActiveSessions userId='local-fixture' />)

    expect(await screen.findByText(m.account_no_active_sessions())).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(fixture.mutate).not.toHaveBeenCalled()
  })

  test('session failures are announced without suggesting there are no sessions', async () => {
    fixture.sessions.mockRejectedValue(new Error('Local fixture failure'))
    setup(<ActiveSessions userId='local-fixture' />)

    expect(await screen.findByRole('alert')).toHaveTextContent(m.error_something_went_wrong())
    expect(screen.queryByText(m.account_no_active_sessions())).not.toBeInTheDocument()
  })

  test('notification toggling immediately saves the new preference', async () => {
    fixture.preference
      .mockResolvedValueOnce({ commentRepliesEnabled: true })
      .mockResolvedValue({ commentRepliesEnabled: false })

    setup(<NotificationSettings userId='local-fixture' />)
    const toggle = await screen.findByRole('switch')
    expect(toggle).toBeChecked()
    fireEvent.click(toggle)
    await waitFor(() => {
      expect(fixture.mutate).toHaveBeenCalledTimes(1)
    })
    expect(fixture.mutate.mock.calls[0]?.[0]).toEqual({ commentRepliesEnabled: false })
    await waitFor(() => {
      expect(toggle).not.toBeChecked()
    })
  })
})
