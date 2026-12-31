import type { Route } from '@playwright/test'

import en from '@messages/en.json' with { type: 'json' }

import { expect, test } from '../fixtures/test'
import { fulfillRpc, rejectRpc } from '../utils/rpc'

test('the dial wraps around featured projects and opens the selected project', async ({ page }) => {
  await page.goto('/')
  const machine = page.locator('[data-machine]')
  const dial = machine.getByRole('slider')
  await expect(dial).toHaveAttribute('aria-valuetext', 'Scoutly')
  await dial.press('ArrowLeft')
  await expect(dial).toHaveAttribute('aria-valuetext', 'Links')
  await machine.getByRole('button', { name: en.studio_next }).click()
  await expect(dial).toHaveAttribute('aria-valuetext', 'Scoutly')
  await dial.press('Space')
  await expect(dial).toHaveAttribute('aria-valuetext', 'Uprest')
  await dial.press('Enter')
  await expect(page).toHaveURL('/projects/uprest')
  await expect(page.getByRole('dialog', { name: 'Uprest' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL('/')
  await expect(dial).toHaveAttribute('aria-valuetext', 'Uprest')
})

test('the guide selects a channel and restores keyboard focus to its control', async ({ page }) => {
  await page.goto('/')
  const clock = page.locator('[data-channels]').getByRole('button', { name: en.studio_clock })
  await clock.press('?')
  const guide = page.locator('[data-instrument-panel="guide"]')
  await expect(guide).toContainText(en.studio_controls)
  await guide.getByRole('button', { name: new RegExp(en.studio_clock_help) }).click()
  await expect(guide).toBeHidden()
  await expect(clock).toHaveAttribute('aria-pressed', 'true')
  await expect(clock).toBeFocused()
  const dial = page.locator('[data-machine]').getByRole('slider')
  await expect(dial).toHaveAttribute('aria-valuetext', new RegExp(en.common_hong_kong))
  await dial.press('ArrowRight')
  await expect(dial).toHaveAttribute('aria-valuetext', new RegExp(en.studio_tokyo))
  await dial.press('End')
  await expect(dial).toHaveAttribute('aria-valuetext', new RegExp(en.studio_new_york))
})

test('reduced motion locks screen animation while the guide remains usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page
    .getByRole('banner')
    .getByRole('button', { name: new RegExp(en.command_search) })
    .click()
  await page.getByRole('option', { name: new RegExp(en.studio_help) }).click()
  const motion = page.getByRole('button', { name: en.studio_motion })
  await expect(motion).toBeDisabled()
  await expect(motion).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.press('Escape')

  // Both the command menu and the guide can still be closing after Escape.
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('the mechanical click preference persists independently of the active mode', async ({ page }) => {
  await page.goto('/')
  const sound = page.getByRole('button', { name: en.studio_clicks })
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await page.locator('[data-channels]').getByRole('button', { name: en.studio_clock }).click()
  await sound.click()
  await page.reload()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => localStorage.getItem('nl.clicks'))).toBe('off')
})

test('mechanical clicks can be enabled and disabled while audio startup is pending', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperties(AudioContext.prototype, {
      state: { value: 'suspended' },
      resume: { value: async () => Promise.withResolvers<never>().promise },
    })
  })
  await page.goto('/')
  const sound = page.getByRole('button', { name: en.studio_clicks })
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => localStorage.getItem('nl.clicks'))).toBe('on')
  await sound.click()
  await expect(sound).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => localStorage.getItem('nl.clicks'))).toBe('off')
})

test('the hidden ferry clamps at both ends and returns to the selected channel', async ({ page }) => {
  await page.goto('/')
  const machine = page.locator('[data-machine]')
  const dial = machine.getByRole('slider')
  await dial.press('ArrowRight')
  await machine.getByRole('button', { name: new RegExp(en.studio_boat) }).click()
  await expect(dial).toHaveAccessibleName(new RegExp(en.studio_sail))
  await dial.press('Home')
  await dial.press('ArrowLeft')
  await expect(dial).toHaveAttribute('aria-valuetext', '0%')
  await dial.press('End')
  await dial.press('ArrowRight')
  await expect(dial).toHaveAttribute('aria-valuetext', '100%')
  await dial.press('Enter')
  await expect(dial).toHaveAttribute('aria-valuetext', 'Uprest')
})

test('FM switches loops, toggles playback and stops when leaving the channel', async ({ page }) => {
  await page.goto('/')
  const machine = page.locator('[data-machine]')
  const fm = machine.getByRole('button', { name: /FM$/ })
  const dial = machine.getByRole('slider')
  await fm.click()
  await expect(fm).toHaveAttribute('aria-pressed', 'true')
  const initial = await dial.getAttribute('aria-valuetext')
  await dial.press('Enter')
  const pause = machine.getByRole('button', { name: new RegExp(`^${en.studio_pause}`) })
  await expect(pause).toHaveCount(2)
  await dial.press('ArrowRight')
  await expect(dial).not.toHaveAttribute('aria-valuetext', initial ?? '')
  await expect(pause).toHaveCount(2)
  await dial.press('Enter')
  await expect(pause).toHaveCount(0)
  await dial.press('Enter')
  await expect(pause).toHaveCount(2)
  await fm.click()
  await expect(fm).toHaveAttribute('aria-pressed', 'false')
  await fm.click()
  await expect(machine.getByRole('button', { name: new RegExp(`^${en.studio_play}`) })).toHaveCount(2)
})

test('unavailable audio announces the failure and leaves the controls usable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(globalThis, 'AudioContext', { value: undefined })
  })
  await page.goto('/')
  const machine = page.locator('[data-machine]')
  await machine.getByRole('button', { name: /FM$/ }).click()
  await machine.getByRole('slider').press('Enter')
  await expect(page.locator('[data-instrument] output')).toHaveText(en.studio_sound_error)
  await page.locator('[data-channels]').getByRole('button', { name: en.nav_projects }).click()
  await expect(page.locator('[data-instrument] output')).toHaveText('Scoutly')

  const sound = page.getByRole('button', { name: en.studio_clicks })
  await sound.click()
  await expect(page.locator('[data-instrument] output')).toHaveText(en.studio_sound_error)
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => localStorage.getItem('nl.clicks'))).toBe('on')
})

test('music distinguishes an idle player from an empty ranking', async ({ page }) => {
  await fulfillRpc(page, 'spotify', 'nowPlaying', { isPlaying: false })
  await fulfillRpc(page, 'spotify', 'topTracks', [])
  await page.goto('/')
  await page.locator('[data-channels]').getByRole('button', { name: en.common_music }).click()
  const dial = page.locator('[data-machine]').getByRole('slider')
  await expect(dial).toHaveAttribute('aria-valuetext', `${en.studio_now} · ${en.nav_footer_spotify_idle}`)
  await dial.press('Enter')
  await expect(dial).toHaveAttribute('aria-valuetext', `${en.studio_top} · ${en.studio_no_tracks}`)
  await dial.press('Enter')
  await expect(dial).toHaveAttribute('aria-valuetext', new RegExp(en.studio_now))
})

test('a failed music feed can be retried and the selected track opens separately', async ({ page, context }) => {
  const track = {
    artist: 'Test artist',
    title: 'Selected track',
    imageUrl: null,
    songUrl: 'https://open.spotify.com/track/example',
  }
  await rejectRpc(page, 'spotify/nowPlaying', 'INTERNAL_SERVER_ERROR')
  await fulfillRpc(page, 'spotify', 'topTracks', [track])
  await context.route(track.songUrl, async (route) => route.fulfill({ body: 'Track destination' }))
  await page.goto('/')
  await page.locator('[data-channels]').getByRole('button', { name: en.common_music }).click()
  const dial = page.locator('[data-machine]').getByRole('slider')
  await expect(dial).toHaveAttribute('aria-valuetext', new RegExp(en.nav_unavailable))
  await fulfillRpc(page, 'spotify', 'nowPlaying', { ...track, isPlaying: true, title: 'Live track' })
  await dial.press('Enter')
  await expect(dial).toHaveAttribute('aria-valuetext', /Live track · Test artist/)
  await dial.press('ArrowRight')
  await expect(dial).toHaveAttribute('aria-valuetext', /#1 · Selected track · Test artist/)
  const opened = context.waitForEvent('page')
  await dial.press('Enter')
  await expect(await opened).toHaveURL(track.songUrl)
  await expect(page).toHaveURL('/')
})

test('the stats panel shows disconnected services, locks refresh and updates data in place', async ({ page }) => {
  await fulfillRpc(page, 'wakatime', 'stats', null)
  await fulfillRpc(page, 'wakatime', 'week', { start: '2026-02-02', end: '2026-02-08', hours: 3.5 })
  await fulfillRpc(page, 'github', 'stats', { checkedAt: Date.now(), repositories: [], stars: 1250, followers: 275 })
  await page.goto('/')
  await page.locator('[data-channels]').getByRole('button', { name: en.studio_stats }).click()
  const dial = page.locator('[data-machine]').getByRole('slider')
  await expect(dial).toHaveAttribute('aria-valuetext', new RegExp(en.common_not_connected))
  await dial.press('Enter')
  const report = page.getByRole('dialog', { name: en.studio_overview })
  const ready = report.locator('[data-metric-ready]')
  await expect(ready).toHaveCount(5)
  await expect(ready.nth(1)).toHaveText('3h 30m')
  await expect(ready.nth(2)).toHaveText('1,250')
  const pending = Promise.withResolvers<Route>()
  await page.route('**/api/rpc/wakatime/stats', (route) => {
    pending.resolve(route)
  })
  await report.getByRole('button', { name: en.dashboard_refresh }).click()
  const request = await pending.promise
  const loading = report.getByRole('button', { name: en.nav_loading })
  await expect(loading).toBeDisabled()
  await expect(loading).toHaveCSS('cursor', 'wait')
  await request.fulfill({ json: { json: { checkedAt: Date.now(), hours: 48 } } })
  await expect(ready.first()).toHaveText('48h')
  await expect(report.getByRole('button', { name: en.dashboard_refresh })).toBeEnabled()
  await report.getByRole('link', { name: en.nav_dashboard }).click()
  await expect(page).toHaveURL('/dashboard')
  await expect(report).toBeHidden()
})
