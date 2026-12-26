import en from '@messages/en.json' with { type: 'json' }

import { expect, test } from '../fixtures/test'
import { fulfillRpc, rejectRpc } from '../utils/rpc'

const days = Array.from({ length: 180 }, (_, index) => ({
  date: new Date(Date.UTC(2026, 0, index + 1)).toISOString().slice(0, 10),
  value: index < 150 ? 1 : 2,
}))

const github = {
  checkedAt: Date.now(),
  stars: 2450,
  followers: 76,
  repositories: [{ name: 'Example project', stars: 128, url: 'https://github.com/example/project' }],
}

test.beforeEach(async ({ page }) => {
  await fulfillRpc(page, 'github', 'stats', github)
  await fulfillRpc(page, 'github', 'contributions', null)
  await fulfillRpc(page, 'wakatime', 'stats', { checkedAt: Date.now(), hours: 652 })
  await fulfillRpc(page, 'wakatime', 'history', {
    checkedAt: Date.now(),
    days,
    editors: [{ name: 'Test editor', value: 80 }],
    languages: [{ name: 'TypeScript', value: 120 }],
  })
  await fulfillRpc(page, 'umami', 'traffic', {
    checkedAt: Date.now(),
    days,
    visitors: 202,
    referrers: [{ name: 'example.com', value: 124 }],
  })
  await fulfillRpc(page, 'spotify', 'topArtists', [])
  await fulfillRpc(page, 'spotify', 'topTracks', [])
})

test('loading preview waits for Show data and replaces the preview history entry', async ({ page }) => {
  await page.goto('/about')
  await page.goto('/dashboard?preview=loading')
  const placeholders = page.locator('[data-metric-loading]')
  await expect(placeholders.first()).toBeVisible()
  await expect(page.getByText('Test editor')).toHaveCount(0)
  await page.getByRole('button', { name: en.dashboard_show_data }).click()
  await expect(page).toHaveURL('/dashboard')
  await expect(page.getByText('Test editor')).toBeVisible()
  await expect(placeholders).toHaveCount(0)
  await expect(page.getByText('example.com')).toBeVisible()
  await expect(page.getByText('TypeScript')).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL('/about')
})

test('the range dial updates aggregate totals, comparison and daily values', async ({ page }) => {
  await page.goto('/dashboard')
  const terminal = page.locator('#nl04')
  const range = terminal.getByRole('slider', { name: en.dashboard_dial_help })
  const chart = terminal.getByRole('slider', { name: new RegExp(en.dashboard_graph) })
  const total = terminal.locator('[data-part=readings] strong')
  await expect(total).toHaveText('60')
  await expect(terminal.locator('[data-part=delta] b')).toHaveText('+100%')
  await expect(chart).toHaveAttribute('max', '30')
  await range.press('ArrowRight')
  await expect(chart).toHaveAttribute('max', '90')
  await expect(total).toHaveText('120')
  await chart.press('Home')
  await expect(chart).toHaveValue('1')
  await expect(chart).toHaveAttribute('aria-valuetext', / · 1$/)
  await chart.press('End')
  await expect(chart).toHaveAttribute('aria-valuetext', / · 2$/)
  await range.press('Enter')
  await expect(chart).toHaveAttribute('max', '7')
  await expect(total).toHaveText('14')
  await expect(terminal.locator('[data-part=delta] b')).toHaveText('+0%')
})

test('switching sources changes units and hides the graph for unavailable data', async ({ page }) => {
  await page.goto('/dashboard')
  const terminal = page.locator('#nl04')
  const coding = terminal.getByRole('button', { name: en.dashboard_code })
  await coding.click()
  await expect(terminal.locator('[data-part=readings] strong')).toHaveText('60h')
  await expect(terminal.getByRole('slider', { name: new RegExp(en.dashboard_code_time) })).toBeVisible()
  await terminal.getByRole('button', { name: 'GitHub' }).click()
  await expect(coding).toHaveAttribute('aria-pressed', 'false')
  await expect(terminal).toContainText(en.dashboard_no_signal)
  await expect(terminal.getByRole('slider')).toHaveCount(1)
  await terminal.getByRole('button', { name: en.common_music }).click()
  await expect(terminal).toContainText(en.dashboard_plays)
  await expect(terminal).toContainText(en.dashboard_no_signal)
  await terminal.getByRole('button', { name: en.dashboard_web }).click()
  await expect(terminal.getByRole('slider', { name: new RegExp(en.dashboard_page_views) })).toBeVisible()
})

test('a failed stats source retries independently and restores the repository list', async ({ page }) => {
  await rejectRpc(page, 'github/stats', 'INTERNAL_SERVER_ERROR')
  await page.goto('/dashboard')
  const section = page.getByRole('region', { name: 'GitHub' })
  const retry = section.getByRole('button', { name: en.common_retry })
  await expect(retry).toBeEnabled()
  await expect(page.getByRole('region', { name: en.dashboard_coding })).toContainText('652')
  await page.unroute('**/api/rpc/github/stats')
  await fulfillRpc(page, 'github', 'stats', github)
  await retry.click()
  await expect(section).toContainText('2,450')
  await expect(section).toContainText('76')
  await expect(retry).toBeHidden()
  await expect(page.getByRole('link', { name: /Example project/ })).toHaveAttribute(
    'href',
    'https://github.com/example/project',
  )
})

test('track and artist links remain usable without artwork and recover from a partial failure', async ({ page }) => {
  await fulfillRpc(page, 'spotify', 'topTracks', [
    { artist: 'Artist name', title: 'Track name', songUrl: 'https://open.spotify.com/track/example', imageUrl: null },
  ])
  await rejectRpc(page, 'spotify/topArtists', 'INTERNAL_SERVER_ERROR')
  await page.goto('/dashboard')
  const music = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: new RegExp(en.dashboard_tracks) }) })
  const track = music.getByRole('link', { name: /Track name/ })
  await expect(track).toHaveAttribute('href', 'https://open.spotify.com/track/example')
  const retry = music.getByRole('button', { name: new RegExp(en.dashboard_some_unavailable) })
  await expect(retry).toBeEnabled()
  await fulfillRpc(page, 'spotify', 'topArtists', [
    { name: 'Artist name', url: 'https://open.spotify.com/artist/example', imageUrl: null },
  ])
  await retry.click()
  await expect(music.locator('a[href*="/artist/"]')).toContainText('Artist name')
  await expect(retry).toBeHidden()
  await expect(track).toBeVisible()
})
