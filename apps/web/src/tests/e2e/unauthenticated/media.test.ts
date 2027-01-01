import type { Route } from '@playwright/test'

import en from '@messages/en.json' with { type: 'json' }

import { COMMENT_DELETE_AND_LIKE_POST_SLUG, COMMENT_REPLY_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'

const gallery = `/blog/${COMMENT_REPLY_POST_SLUG}`
const tutorial = `/blog/${COMMENT_DELETE_AND_LIKE_POST_SLUG}`
const example = '/blog/blender-to-react#try-it-with-one-button'

test.use({ reducedMotion: 'reduce' })

test('the image gallery zooms, navigates by keyboard and restores focus to its trigger', async ({ page }) => {
  await page.goto(gallery)
  const first = page.getByRole('button', { name: /Raycast command palette/ })
  await first.click()
  const dialog = page.getByRole('dialog', { name: en.blog_image_viewer_images })
  const previous = dialog.getByRole('button', { name: en.blog_image_viewer_previous })
  const zoomOut = dialog.getByRole('button', { name: en.blog_image_viewer_zoom_out })
  await expect(previous).toBeDisabled()
  await expect(zoomOut).toBeDisabled()
  await dialog.getByRole('button', { name: en.blog_image_viewer_zoom_in }).click()
  await expect(zoomOut).toBeEnabled()
  await zoomOut.click()
  await expect(zoomOut).toBeDisabled()
  await page.keyboard.press('ArrowRight')
  await expect(previous).toBeEnabled()
  await expect(dialog.getByRole('img', { name: /Linear issue list/ })).toBeInViewport({ ratio: 0.5 })
  await previous.click()
  await expect(previous).toBeDisabled()
  await expect(dialog.getByRole('img', { name: /Raycast command palette/ })).toBeInViewport({ ratio: 0.5 })
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(first).toBeFocused()
})

test('an illustration signals loading until the requested image arrives', async ({ page }) => {
  const pending = Promise.withResolvers<Route>()
  await page.route('**/raycast-com-*.webp', (route) => {
    pending.resolve(route)
  })
  await page.goto(`${gallery}#raycast`, { waitUntil: 'domcontentloaded' })
  const frame = page.getByRole('button', { name: /Raycast command palette/ }).locator('[data-loading]')
  await frame.scrollIntoViewIfNeeded()
  const request = await pending.promise
  await expect(frame).toHaveAttribute('data-loading', 'true')
  await request.continue()
  await expect(frame).toHaveAttribute('data-loading', 'false')
})

test('an unavailable illustration is omitted from the gallery', async ({ page }) => {
  await page.route('**/raycast-com-*.webp', async (route) => route.fulfill({ status: 404 }))
  await page.goto(`${gallery}#raycast`)
  await expect(page.getByText(en.blog_image_unavailable)).toBeVisible()
  await expect(page.getByRole('button', { name: /Raycast command palette/ })).toHaveCount(0)
  await page.getByRole('button', { name: /Linear issue list/ }).click()
  const dialog = page.getByRole('dialog', { name: en.blog_image_viewer_images })
  await expect(dialog.getByRole('button', { name: en.blog_image_viewer_previous })).toBeDisabled()
  await expect(dialog.getByRole('button', { name: en.blog_image_viewer_next })).toBeEnabled()
  await dialog.getByRole('button', { name: en.common_labels_close }).click()
  await expect(dialog).toBeHidden()
})

test.describe('article examples', () => {
  test.use({ clipboard: 'granted' })

  test('collapsing and expanding a file tree keeps nested file paths keyboard accessible', async ({ page }) => {
    await page.goto(`${tutorial}#file-tree`)
    const figure = page.locator('[data-file-tree]')
    const path = 'data/blog/markdown.mdx'
    const file = figure.getByRole('treeitem', { name: `${en.blog_file_tree_copy} · ${path}` })
    await expect(file).toBeVisible()
    await figure.getByRole('button', { name: en.blog_file_tree_collapse }).click()
    await expect(file).toBeHidden()
    await figure.getByRole('button', { name: en.blog_file_tree_expand }).click()
    await file.press('Enter')
    await expect(figure.getByRole('status')).toHaveText(`${en.blog_file_tree_copied} · ${path}`)
    expect(await page.evaluate(async () => navigator.clipboard.readText())).toBe(path)
  })

  test('the local editor supports resizing, wrapping and copying with the remote preview offline', async ({ page }) => {
    await page.route('https://*.codesandbox.io/**', async (route) => route.abort())
    await page.goto(example)
    const sandbox = page.locator('[data-mdx-sandbox]')
    await sandbox.scrollIntoViewIfNeeded()
    const editor = sandbox.locator('[contenteditable="true"]')
    await expect(editor).toContainText('export default function Counter()')
    await editor.press('Home')
    await page.keyboard.insertText('// Local edit\n')
    await expect(editor).toContainText('// Local edit')
    const divider = sandbox.getByRole('separator', { name: en.blog_sandbox_resize })
    await expect(divider).toHaveAttribute('aria-valuenow', '57')
    await divider.press('ArrowRight')
    await expect(divider).toHaveAttribute('aria-valuetext', '60%')
    await divider.press('End')
    await expect(divider).toHaveAttribute('aria-valuenow', '65')
    await divider.press('Home')
    await expect(divider).toHaveAttribute('aria-valuenow', '35')
    const wrap = sandbox.getByRole('button', { name: en.blog_wrap_code })
    await expect(wrap).toHaveAttribute('aria-pressed', 'true')
    await wrap.click()
    await expect(wrap).toHaveAttribute('aria-pressed', 'false')
    await sandbox.getByRole('button', { name: en.common_aria_labels_copy_code }).click()
    await expect(sandbox.getByRole('button', { name: en.blog_code_copied })).toBeVisible()
    const copied = await page.evaluate(async () => navigator.clipboard.readText())
    expect(copied).toContain('// Local edit')
    expect(copied).toContain('export default function Counter()')
  })
})

for (const [path, duration] of [
  [tutorial, '0:08'],
  ['/blog/blender-to-react', '0:16'],
] as const) {
  test(`the video cover on ${path} shows ${duration} before playback`, async ({ page }) => {
    await page.goto(path)
    const player = page.locator('[data-video]')
    await expect(player.locator('video')).toHaveAttribute('preload', 'none')
    await expect(player.getByRole('button', { name: en.video_play }).getByText(duration, { exact: true })).toBeVisible()
  })
}

test('the silent tutorial plays, pauses, changes speed, seeks and replays', async ({ page }) => {
  await page.goto(`${tutorial}#video-player`)
  const player = page.locator('[data-video]')
  const media = player.locator('video')
  await player.getByRole('button', { name: `${en.video_play} · Next.js + MDX` }).click()
  const currentTime = async () => media.evaluate((video: HTMLVideoElement) => video.currentTime)
  await expect.poll(currentTime).toBeGreaterThan(0.1)
  // The controls can fade out while the first frame is decoding.
  await player.getByRole('button', { name: en.video_pause, exact: true }).press('Enter')
  await expect(media).toHaveJSProperty('paused', true)
  await expect(media).toHaveJSProperty('ended', false)
  await expect(player.getByRole('button', { name: en.video_mute })).toHaveCount(0)
  await player.getByRole('combobox', { name: en.video_speed }).selectOption({ label: '1.5×' })
  await expect(media).toHaveJSProperty('playbackRate', 1.5)

  const seek = player.getByRole('slider', { name: en.video_seek })
  await seek.press('Home')
  await expect.poll(currentTime).toBeLessThan(0.1)
  await seek.press('ArrowRight')
  await expect.poll(currentTime).toBeGreaterThan(0.5)
  await expect(media).toHaveJSProperty('paused', true)

  await seek.press('End')
  await expect(media).toHaveJSProperty('ended', true)
  await player.getByRole('button', { name: en.video_replay }).click()
  await expect(media).toHaveJSProperty('paused', false)
  await expect(media).toHaveJSProperty('ended', false)
  await expect
    .poll(async () => media.evaluate((video: HTMLVideoElement) => video.currentTime / video.duration))
    .toBeLessThan(0.5)
})

test('a failed video request shows a retry control and can recover', async ({ page }) => {
  await page.route('**/demo.mp4', async (route) => route.fulfill({ status: 503 }))
  await page.goto(`${tutorial}#video-player`)
  const player = page.locator('[data-video]')
  const media = player.locator('video')
  await player.getByRole('button', { name: `${en.video_play} · Next.js + MDX` }).click()
  await expect(player.getByText(en.video_failure)).toBeVisible()
  await expect(media).toHaveJSProperty('paused', true)
  await page.unroute('**/demo.mp4')
  await player.getByRole('button', { name: `${en.video_retry} · Next.js + MDX` }).click()
  await expect(media).toHaveJSProperty('paused', false)
  await expect.poll(async () => media.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0.1)
  await expect(player.getByText(en.video_failure)).toBeHidden()
})

test.describe('when the browser denies full screen', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      // Match the browser's rejected promise when an embedding page disallows full screen.
      // oxlint-disable-next-line typescript/require-await
      Element.prototype.requestFullscreen = async () => {
        throw new TypeError('Full screen is disabled')
      }
    })
  })

  test('the video shortcut expands in place and Escape restores scrolling without resuming playback', async ({
    page,
  }) => {
    await page.goto(`${tutorial}#video-player`)
    const player = page.locator('[data-video]')
    const enter = player.getByRole('button', { name: en.video_enter, exact: true })
    await player.getByRole('button', { name: `${en.video_play} · Next.js + MDX` }).click()
    await player.getByRole('button', { name: en.video_pause, exact: true }).click()
    await enter.press('f')
    await expect(player.locator('[data-video-expanded]')).toBeInViewport()
    await expect(player.getByRole('button', { name: en.video_exit })).toBeFocused()
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden')
    await page.keyboard.press('Escape')
    await expect(player.locator('[data-video-expanded]')).toHaveCount(0)
    await expect(page.locator('html')).not.toHaveCSS('overflow', 'hidden')
    await expect(enter).toBeVisible()
    await expect(player.locator('video')).toHaveJSProperty('paused', true)
  })

  test('the sandbox keeps the edited code when leaving its expanded view', async ({ page }) => {
    await page.route('https://*.codesandbox.io/**', async (route) => route.abort())
    await page.goto(example)
    const sandbox = page.locator('[data-mdx-sandbox]')
    await sandbox.scrollIntoViewIfNeeded()
    const editor = sandbox.locator('[contenteditable="true"]')
    await expect(editor).toContainText('export default function Counter()')
    const enter = sandbox.getByRole('button', { name: en.video_enter, exact: true })
    await enter.click()
    await expect(sandbox.locator('[data-sandbox-expanded]')).toBeInViewport()
    await expect(sandbox.getByRole('button', { name: en.video_exit })).toBeFocused()
    await editor.press('Home')
    await page.keyboard.insertText('// Expanded edit\n')
    await page.keyboard.press('Escape')
    await expect(sandbox.locator('[data-sandbox-expanded]')).toHaveCount(0)
    await expect(enter).toBeVisible()
    await expect(editor).toContainText('// Expanded edit')
  })
})

test.describe('interactive article diagrams', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://*.codesandbox.io/**', async (route) => route.abort())
    await page.goto('/blog/blender-to-react')
    const screen = page.getByRole('figure', { name: /Assembly/ }).locator('canvas')
    await screen.scrollIntoViewIfNeeded()
    // Each lab is loaded lazily. Check that its first frame has been painted.
    await expect
      .poll(async () =>
        screen.evaluate((canvas: HTMLCanvasElement) => {
          const pixels = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height)
          return pixels?.data.some((channel) => channel !== 0)
        }),
      )
      .toBe(true)
  })

  test('the assembly, lighting and projection controls update their own diagrams', async ({ page }) => {
    const assembly = page.getByRole('figure', { name: /Assembly/ })
    const pattern = assembly.getByRole('slider', { name: 'Select a pattern' })
    await expect(pattern).toHaveAttribute('aria-valuetext', 'Waves')
    await assembly.getByRole('button', { name: 'Case' }).click()
    await expect(pattern).toHaveCount(0)
    await assembly.getByRole('button', { name: 'Corners' }).click()
    await expect(assembly.getByRole('button', { name: 'Corners' })).toHaveAttribute('aria-pressed', 'true')
    await assembly.getByRole('button', { name: 'Live' }).click()
    await expect(pattern).toBeVisible()
    const split = page.getByRole('slider', { name: 'Rendered area' })
    await split.press('End')
    await expect(split).toHaveValue('100')
    const projection = page.getByRole('figure', { name: /Registration/ })
    const matrix = projection.getByText(/^matrix\(/)
    const projected = await matrix.textContent()
    await projection.getByRole('button', { name: 'Flat' }).click()
    await expect(matrix).toHaveText('matrix(1.000, 0.000, 0.000, 1.000, 0, 0)')
    await projection.getByRole('button', { name: 'Projected' }).click()
    await expect(matrix).toHaveText(projected ?? '')
    const width = projection.getByRole('slider', { name: 'Panel width' })
    await width.press('Home')
    await expect(width).toHaveValue('45')
    await expect(split).toHaveValue('100')
  })

  test('the canvas can be paused and the example dial wraps in both directions', async ({ page }) => {
    const canvas = page.getByRole('figure', { name: /Canvas/ })
    await canvas.getByRole('button', { name: 'Spectrum', exact: true }).click()
    await canvas.getByRole('button', { name: 'Pause Spectrum display' }).click()
    await expect(canvas.getByRole('button', { name: 'Resume Spectrum display' })).toBeVisible()
    await canvas.getByRole('button', { name: 'Clock', exact: true }).click()
    await expect(canvas.getByRole('button', { name: 'Pause Hong Kong display' })).toBeVisible()
    const dial = page.getByRole('figure', { name: /Input/ })
    const control = dial.getByRole('slider', { name: 'Select a pattern' })
    await dial.getByRole('button', { name: 'Orbits', exact: true }).click()
    await expect(control).toHaveAttribute('aria-valuetext', 'Orbits')
    await control.press('ArrowRight')
    await expect(dial.getByRole('button', { name: 'Terrain', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(dial.getByRole('status')).toHaveText(/Index 0 .* Terrain/)
    await control.press('ArrowLeft')
    await expect(dial.getByRole('status')).toHaveText(/Index 2 .* Orbits/)
  })
})
