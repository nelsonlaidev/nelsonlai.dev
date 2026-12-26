import en from '@messages/en.json' with { type: 'json' }
import { allPosts } from 'content-collections'

import { isPublishedPost } from '@/features/posts/posts.server'

import { COMMENT_SUBMIT_AND_VIEW_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'

const searchMessages = {
  placeholder: en.blog_search_placeholder,
  'no-posts-found': en.blog_search_no_posts_found,
}

const englishPosts = allPosts.filter((post) => isPublishedPost(post) && post.locale === 'en')

test.describe('blog search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/blog')
    await expect(page.getByRole('searchbox', { name: searchMessages.placeholder })).toBeEditable()
  })

  test('featured controls, the cartridge and keyboard navigate the same sequence', async ({ page }) => {
    const featured = page.getByRole('region', { name: en.blog_featured_articles })
    const link = featured.getByRole('link', { name: en.blog_read_article, exact: true })
    const first = await link.getAttribute('href')
    const next = featured.getByRole('button', { name: en.blog_next_post, exact: true })
    await next.click()
    await expect(link).not.toHaveAttribute('href', first ?? '')
    const second = await link.getAttribute('href')
    await next.press('ArrowLeft')
    await expect(link).toHaveAttribute('href', first ?? '')
    await featured.locator('[data-cartridge-control]').click()
    await expect(link).toHaveAttribute('href', second ?? '')
    await link.click()
    await expect(page).toHaveURL(second ?? '')
    await page.goBack()
    await expect(link).toHaveAttribute('href', second ?? '')
    await featured.getByRole('button', { name: en.blog_prev_post, exact: true }).click()
    await expect(link).toHaveAttribute('href', first ?? '')
  })

  test('filters articles by a partial title and shows multiple matches', async ({ page }) => {
    const postTitles = page.getByRole('main').getByRole('article').getByRole('heading', { level: 3 })
    const query = 'with'
    const expectedPosts = englishPosts.filter((post) => post.title.toLowerCase().includes(query))

    await page.getByRole('searchbox', { name: searchMessages.placeholder }).fill(query)

    await expect(postTitles).toHaveCount(expectedPosts.length)
    await Promise.all(
      expectedPosts.map(async (post) => {
        await expect(
          page.getByRole('main').getByRole('article').getByRole('heading', { name: post.title, level: 3, exact: true }),
        ).toBeVisible()
      }),
    )
    await expect(page.getByText(searchMessages['no-posts-found'], { exact: true })).toBeHidden()
  })

  for (const query of ['better auth', 'BETTER AUTH', 'bEtTeR aUtH']) {
    test(`finds the same article when searching for "${query}"`, async ({ page }) => {
      const resultLinks = page
        .getByRole('main')
        .getByRole('link')
        .filter({ has: page.getByRole('heading', { level: 3 }) })

      await page.getByRole('searchbox', { name: searchMessages.placeholder }).fill(query)

      await expect(resultLinks).toHaveCount(1)
      await expect(resultLinks).toHaveAttribute('href', `/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
      await expect(page.getByText(searchMessages['no-posts-found'], { exact: true })).toBeHidden()
    })
  }

  test('shows an empty state and recovers when the search matches an article', async ({ page }) => {
    const searchInput = page.getByRole('searchbox', { name: searchMessages.placeholder })
    const postTitles = page.getByRole('main').getByRole('article').getByRole('heading', { level: 3 })
    const emptyState = page.getByText(searchMessages['no-posts-found'], { exact: true })
    const post = englishPosts.find((entry) => entry.slug === COMMENT_SUBMIT_AND_VIEW_POST_SLUG)
    expect(post).toBeDefined()

    await searchInput.fill('no-matching-blog-post-e2e')

    await expect(emptyState).toBeVisible()
    await expect(postTitles).toHaveCount(0)

    await searchInput.fill('Better Auth')

    await expect(emptyState).toBeHidden()
    await expect(postTitles).toHaveText([post?.title ?? ''])
  })

  test('restores all articles in their original order when the search is cleared', async ({ page }) => {
    const searchInput = page.getByRole('searchbox', { name: searchMessages.placeholder })
    const postTitles = page.getByRole('main').getByRole('article').getByRole('heading', { level: 3 })

    await expect(postTitles).toHaveCount(englishPosts.length)
    const initialTitles = await postTitles.allTextContents()

    await searchInput.fill('Better Auth')
    await expect(postTitles).toHaveCount(1)

    await searchInput.clear()

    await expect(searchInput).toHaveValue('')
    await expect(postTitles).toHaveText(initialTitles)
    await expect(page.getByText(searchMessages['no-posts-found'], { exact: true })).toBeHidden()
  })

  test('opens an article and restores the filter when navigating back', async ({ page }) => {
    const resultLinks = page
      .getByRole('main')
      .getByRole('link')
      .filter({ has: page.getByRole('heading', { level: 3 }) })
    const post = englishPosts.find((entry) => entry.slug === COMMENT_SUBMIT_AND_VIEW_POST_SLUG)
    expect(post).toBeDefined()

    await page.getByRole('searchbox', { name: searchMessages.placeholder }).fill('Better Auth')
    await expect(resultLinks).toHaveCount(1)

    await resultLinks.click()

    await expect(page).toHaveURL(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(post?.title ?? '')
    await expect(page.getByRole('article')).toBeVisible()

    await page.goBack()
    await expect(page).toHaveURL('/blog')
    await expect(page.getByRole('searchbox', { name: searchMessages.placeholder })).toHaveValue('Better Auth')
    await expect(resultLinks).toHaveCount(1)
    await page.goForward()
    await expect(page).toHaveURL(`/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}`)
  })
})
