import type { Locator } from '@playwright/test'

import en from '@messages/en.json' with { type: 'json' }

import { COMMENT_SUBMIT_AND_VIEW_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'

// Exercise touch hit targets on mobile and the keyboard activation path on desktop.
async function activate(control: Locator, touch: boolean) {
  await (touch ? control.tap() : control.press('Enter'))
}

test('navigation opens search and returns one level from languages', async ({ page, hasTouch }) => {
  await page.setViewportSize({ width: 390, height: 740 })
  await page.goto('/')
  const menu = page.locator('header').getByRole('button', { name: en.nav_toggle })
  await expect(menu).toBeEnabled()
  await activate(menu, hasTouch)
  await activate(page.locator('#mobile-navigation').getByRole('button', { name: en.command_search }), hasTouch)
  const search = page.getByRole('combobox', { name: en.command_search })
  await expect(search).toBeVisible()
  await search.fill(en.nav_change_language)
  await page.getByRole('option', { name: /^Language ·/ }).click()
  await expect(search).toHaveAttribute('placeholder', en.nav_change_language)
  await page.getByRole('button', { name: en.common_back }).click()
  await expect(search).toHaveAttribute('placeholder', en.command_search)
  await page.keyboard.press('Escape')
  await expect(search).toBeHidden()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('instrument input changes the clock preference once and survives a reload', async ({ page, hasTouch }) => {
  await page.goto('/')
  const channel = page.locator('[data-channels]').getByRole('button', { name: en.studio_clock })
  await activate(channel, hasTouch)
  await expect(channel).toHaveAttribute('aria-pressed', 'true')
  const dial = page.locator('[data-machine]').getByRole('slider')
  const position = await dial.evaluate((node) => node.ariaValueNow)
  await dial.press('ArrowRight')
  await expect(dial).not.toHaveJSProperty('ariaValueNow', position)
  const display = page.locator('[data-machine] button').filter({ has: page.locator('canvas') })
  await activate(display, hasTouch)
  await expect.poll(async () => page.evaluate(() => localStorage.getItem('nl.clock'))).toBe('12')
  await page.reload()
  await expect(page.locator('[data-machine] canvas')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('nl.clock'))).toBe('12')
})

test('project preview follows browser history and releases the page', async ({ page }) => {
  await page.goto('/projects')
  const sort = page.getByRole('combobox').first()
  await expect(sort).toBeVisible()
  const native = await page.evaluate(() => matchMedia('(width < 768px), (pointer: coarse)').matches)
  await expect(sort).toHaveJSProperty('tagName', native ? 'SELECT' : 'BUTTON')
  const card = page.locator('[data-project-card]').first()
  await card.click()
  const preview = page.getByRole('dialog')
  await expect(preview).toBeVisible()
  await page.goBack()
  await expect(preview).toBeHidden()
  await expect(page).toHaveURL('/projects')
  await page.goForward()
  await expect(preview).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(preview).toBeHidden()
  await expect(card).toBeVisible()
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
})

for (const size of [
  { width: 320, height: 740 },
  { width: 844, height: 390 },
]) {
  test(`reader controls stay reachable at ${size.width} × ${size.height}`, async ({ page }) => {
    await page.setViewportSize(size)
    await page.goto(`/zh-TW/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
    await expect(page.locator('#post-body')).toBeVisible()
    await page.evaluate(async () => {
      await document.fonts.ready
    })
    await expect
      .poll(async () =>
        page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      )
      .toBeLessThanOrEqual(1)
    const preferences = page.locator('#reader-rail').getByRole('button', { name: /^Aa/ })
    await preferences.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
}

test('guestbook preserves input during composition and rotation', async ({ page }) => {
  await page.goto('/guestbook')
  const editor = page.getByPlaceholder(en.guestbook_placeholder)
  await expect(editor).toBeEditable()
  const draft = '日本語で入力中'
  await editor.focus()
  await editor.dispatchEvent('compositionstart', { bubbles: true })
  await editor.fill(draft)
  await editor.dispatchEvent('keydown', { key: 'Enter', isComposing: true, ctrlKey: true })
  await editor.dispatchEvent('compositionend', { data: draft })
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(editor).toHaveValue(draft)
  await expect(page.getByRole('button', { name: en.guestbook_message_submit })).toBeEnabled()
})

test('dashboard sources and desk pins respond to keyboard and touch', async ({ page, hasTouch }) => {
  await page.goto('/dashboard')
  const source = page.locator('#nl04 [data-part=source]').nth(1)
  await activate(source, hasTouch)
  await expect(source).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/uses')
  const pins = page.locator('button[data-pin]')
  await pins.first().press('ArrowRight')
  await expect(pins.nth(1)).toBeFocused()
  await activate(pins.nth(1), hasTouch)
  await expect(pins.nth(1)).toHaveAttribute('aria-pressed', 'true')
})
