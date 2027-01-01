import type * as Router from '@tanstack/react-router'

import { QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { createQueryClient } from '@/lib/query-client'
import { m } from '@/paraglide/messages'
import { DashboardStats, useDashboardStats } from '@/routes/_main/-components/dashboard/stats'

type MockLinkProps = {
  to: string
  children: React.ReactNode
}

type CounterProps = {
  value: number
}

const fixture = vi.hoisted(() => ({
  github: vi.fn<() => Promise<object>>(),
  toast: vi.fn<
    (message: {
      actionProps?: {
        onClick: () => void
      }
    }) => void
  >(),
}))

vi.mock('@nelsonlaidev/ui/components/toast', () => ({ toast: { add: fixture.toast } }))

function source(name: string, data: object) {
  return {
    queryOptions: (options: object = {}) => ({
      queryKey: [name],
      queryFn: name === 'github' ? fixture.github : vi.fn<() => Promise<object>>().mockResolvedValue(data),
      ...options,
    }),
  }
}

vi.mock('@/lib/orpc-client', () => {
  return {
    orpc: {
      wakatime: { stats: source('wakatime', { hours: 2345 }) },
      github: { stats: source('github', {}) },
      posts: { totals: source('posts', { views: 1112, likes: 13 }) },
    },
  }
})

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof Router>()),
  Link: (props: MockLinkProps) => <a href={props.to}>{props.children}</a>,
}))

vi.mock('@/routes/_main/-components/dashboard/counter', () => ({
  Counter: (props: CounterProps) => <>{props.value}</>,
}))

beforeEach(() => {
  fixture.github.mockReset().mockRejectedValue(new Error('Fixture service unavailable'))
  fixture.toast.mockReset()
})

function Stats() {
  const stats = useDashboardStats(true)
  return <DashboardStats {...stats} />
}

describe('Dashboard statistics', () => {
  test('pairs each metric with its service value', async () => {
    const client = createQueryClient()
    fixture.github.mockResolvedValue({ stars: 89, followers: 10 })
    const view = render(
      <QueryClientProvider client={client}>
        <Stats />
      </QueryClientProvider>,
    )
    await screen.findByText('89')

    for (const [label, value] of [
      [m.dashboard_stat_coding_hours(), '2345h'],
      [m.dashboard_stat_github_stars(), '89'],
      [m.dashboard_stat_github_followers(), '10'],
      [m.dashboard_stat_blog_total_views(), '1112'],
      [m.dashboard_stat_blog_total_likes(), '13'],
    ] as const) {
      expect(screen.getByText(label).closest('dt')?.nextElementSibling?.textContent).toBe(value)
    }
    view.unmount()
    client.clear()
  })

  test('retries an initially failed query and restores only its group', async () => {
    const client = createQueryClient()

    const view = render(
      <QueryClientProvider client={client}>
        <Stats />
      </QueryClientProvider>,
    )

    const github = screen.getByRole('region', { name: 'GitHub' })
    await waitFor(() => {
      expect(within(github).getAllByText(m.dashboard_unavailable())).toHaveLength(2)
    })
    const announcement = github.querySelector('[aria-live="polite"]')
    expect(announcement).toHaveTextContent(`GitHub — ${m.dashboard_unavailable()}`)
    expect(announcement).not.toContainElement(within(github).getByRole('button', { name: m.common_retry() }))
    expect(fixture.toast).not.toHaveBeenCalled()
    expect(
      client
        .getQueryCache()
        .find({ queryKey: ['github'] })
        ?.isActive(),
    ).toBe(true)
    expect(screen.getByText('2345')).toBeInTheDocument()
    expect(screen.getByText('1112')).toBeInTheDocument()

    fixture.github.mockResolvedValue({ stars: 123, followers: 4567 })
    fireEvent.click(within(github).getByRole('button', { name: m.common_retry() }))
    expect(await screen.findByText('4567')).toBeInTheDocument()
    expect(within(github).queryByText(m.dashboard_unavailable())).not.toBeInTheDocument()
    expect(announcement).toBeEmptyDOMElement()
    expect(fixture.github).toHaveBeenCalledTimes(2)
    expect(fixture.toast).not.toHaveBeenCalled()

    view.unmount()
    client.clear()
  })

  test('a failed retry stays recoverable for another attempt', async () => {
    const client = createQueryClient()

    const view = render(
      <QueryClientProvider client={client}>
        <Stats />
      </QueryClientProvider>,
    )

    const github = screen.getByRole('region', { name: 'GitHub' })
    fireEvent.click(await within(github).findByRole('button', { name: m.common_retry() }))
    await waitFor(() => {
      expect(fixture.github).toHaveBeenCalledTimes(2)
    })

    fixture.github.mockResolvedValue({ stars: 123, followers: 4567 })
    fireEvent.click(await within(github).findByRole('button', { name: m.common_retry() }))
    expect(await screen.findByText('4567')).toBeInTheDocument()

    view.unmount()
    client.clear()
  })

  test('keeps cached metrics without duplicating the local error with a global toast', async () => {
    const client = createQueryClient()
    client.setQueryData(['github'], { stars: 123, followers: 4567 })

    const view = render(
      <QueryClientProvider client={client}>
        <Stats />
      </QueryClientProvider>,
    )

    await act(async () => {
      await client.refetchQueries({ queryKey: ['github'], exact: true })
    })

    expect(fixture.toast).not.toHaveBeenCalled()
    expect(screen.getAllByText('4567')).toHaveLength(1)

    fixture.github.mockResolvedValue({ stars: 124, followers: 4568 })
    await act(async () => {
      await client.refetchQueries({ queryKey: ['github'], exact: true })
    })
    expect(await screen.findByText('4568')).toBeInTheDocument()

    view.unmount()
    client.clear()
  })
})
