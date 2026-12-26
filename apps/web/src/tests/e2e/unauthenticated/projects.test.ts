import en from '@messages/en.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }
import { allProjects } from 'content-collections'

import { LOCALE_LABELS } from '@/lib/locales'

import { expect, test } from '../fixtures/test'

const projects = allProjects.filter((project) => project.locale === 'en')
const archive = projects.filter((project) => project.featured === undefined)

test.describe('project catalog', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/projects')
    await expect(page.getByRole('combobox', { name: en.studio_order })).toHaveText(en.studio_newest)
  })

  for (const [field, query] of [
    ['title', ' sCoUtLy '],
    ['technology', 'Ratatui'],
    ['description', 'Website crawler'],
  ] as const) {
    test(`search finds featured projects by ${field}`, async ({ page }) => {
      const search = page.getByRole('searchbox', { name: en.studio_search_projects })
      const featured = page.getByRole('region', { name: en.studio_featured })
      const rows = page.locator('[data-project-card="row"] strong')
      await expect(featured.getByRole('link')).toHaveCount(projects.length - archive.length)
      await search.fill(query)
      await expect(featured).toBeHidden()
      await expect(rows).toHaveText(['Scoutly'])
      await expect(page).toHaveURL('/projects')
      await search.clear()
      await expect(featured).toBeVisible()
      await expect(rows).toHaveCount(archive.length)
    })
  }

  test('clearing a missing project restores the archive and input focus', async ({ page }) => {
    const search = page.getByRole('searchbox', { name: en.studio_search_projects })
    await search.fill('no-project-357912')
    await expect(page.getByText(en.command_none)).toBeVisible()
    await expect(page.locator('[data-project-card]')).toHaveCount(0)
    await page.getByRole('button', { name: en.command_clear }).click()
    await expect(search).toHaveValue('')
    await expect(search).toBeFocused()
    await expect(page.locator('[data-project-card]')).toHaveCount(projects.length)
  })

  test('the archive sorts by creation date and name and remembers order after navigation', async ({ page }) => {
    const sort = page.getByRole('combobox', { name: en.studio_order })
    const rows = page.locator('[data-project-card="row"] strong')
    const byDate = archive.toSorted((a, b) => a.dateCreated.localeCompare(b.dateCreated))
    await expect(rows).toHaveText(byDate.toReversed().map((project) => project.title))
    await sort.click()
    await page.getByRole('option', { name: en.studio_oldest }).click()
    await expect(rows).toHaveText(byDate.map((project) => project.title))
    await sort.click()
    await page.getByRole('option', { name: en.common_by_name }).click()
    const names = archive.map((project) => project.title).toSorted((a, b) => a.localeCompare(b, 'en'))
    await expect(rows).toHaveText(names)
    await page.getByRole('banner').getByRole('link', { name: en.nav_blog }).click()
    await expect(page).toHaveURL('/blog')
    await page.goBack()
    await expect(rows).toHaveText(names)
    await expect(sort).toHaveText(en.common_by_name)
  })

  test('changing locale preserves the active search and sort', async ({ page }) => {
    await page.getByRole('combobox', { name: en.studio_order }).click()
    await page.getByRole('option', { name: en.studio_oldest }).click()
    await page.getByRole('searchbox', { name: en.studio_search_projects }).fill('Rust')
    await page.getByRole('banner').getByRole('button', { name: en.common_labels_settings }).click()
    await page.getByRole('combobox', { name: en.nav_change_language }).click()
    await page.getByRole('option', { name: LOCALE_LABELS['zh-TW'], exact: true }).click()
    await expect(page).toHaveURL('/zh-TW/projects')
    await expect(page.getByRole('combobox', { name: zhTW.nav_change_language })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('searchbox', { name: zhTW.studio_search_projects })).toHaveValue('Rust')
    await expect(page.getByRole('combobox', { name: zhTW.studio_order })).toHaveText(zhTW.studio_oldest)
    await expect(page.locator('[data-project-card="row"]').filter({ hasText: 'Scoutly' })).toHaveAttribute(
      'href',
      '/zh-TW/projects/scoutly',
    )
  })

  test('the featured preview changes project, title and URL without adding history entries', async ({ page }) => {
    const originalTitle = await page.title()
    const first = page.getByRole('region', { name: en.studio_featured }).getByRole('link', { name: /^Scoutly/ })
    await first.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toHaveAccessibleName('Scoutly')
    await expect(page).toHaveTitle(/Scoutly/)
    await expect(dialog.getByRole('button', { name: en.studio_prev })).toBeDisabled()
    const next = dialog.getByRole('button', { name: en.studio_next })
    await next.click()
    await expect(dialog).toHaveAccessibleName('Uprest')
    await expect(page).toHaveURL('/projects/uprest')
    await expect(page).toHaveTitle(/Uprest/)
    await next.click()
    await expect(dialog).toHaveAccessibleName('Links')
    await expect(next).toBeDisabled()
    await dialog.getByRole('button', { name: en.common_labels_close }).click()
    await expect(page).toHaveURL('/projects')
    await expect(dialog).toBeHidden()
    await expect(page).toHaveTitle(originalTitle)
  })

  test('a filtered preview can be expanded and Back restores the matching results', async ({ page }) => {
    const search = page.getByRole('searchbox', { name: en.studio_search_projects })
    await search.fill('Zsh Web')
    const result = page.locator('[data-project-card="row"]')
    await expect(result).toHaveCount(1)
    await result.click()
    const preview = page.getByRole('dialog', { name: 'Zsh Web' })
    await preview.getByRole('link', { name: en.studio_full_page }).click()
    await expect(preview).toBeHidden()
    await expect(page).toHaveURL('/projects/zsh-web')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Zsh Web')
    await page.goBack()
    await expect(search).toHaveValue('Zsh Web')
    await expect(result).toHaveCount(1)
  })
})

test('direct project links expose the repository, stack and adjacent pages', async ({ page }) => {
  await page.goto('/projects/scoutly')
  const main = page.getByRole('main')
  await expect(main.getByRole('article')).toContainText('Ratatui')
  await expect(main.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/nelsonlaidev/scoutly',
  )
  await expect(main.getByRole('link', { name: new RegExp(en.studio_prev) })).toHaveCount(0)
  await main.getByRole('link', { name: new RegExp(en.studio_next) }).click()
  await expect(page).toHaveURL('/projects/uprest')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Uprest')
  await main.getByRole('link', { name: new RegExp(en.studio_prev) }).click()
  await expect(page).toHaveURL('/projects/scoutly')
  await main.getByRole('link', { name: en.nav_projects, exact: true }).click()
  await expect(page).toHaveURL('/projects')
})
