import en from '@messages/en.json' with { type: 'json' }
import es from '@messages/es.json' with { type: 'json' }
import ja from '@messages/ja.json' with { type: 'json' }
import ptBR from '@messages/pt-BR.json' with { type: 'json' }
import zhCN from '@messages/zh-CN.json' with { type: 'json' }
import zhTW from '@messages/zh-TW.json' with { type: 'json' }
import { allPosts } from 'content-collections'

import { LOCALE_LABELS } from '@/lib/locales'
import { getLocalizedUrl, getOgImageUrl } from '@/lib/url'
import { locales } from '@/paraglide/runtime'

import { COMMENT_SUBMIT_AND_VIEW_POST_SLUG } from '../fixtures/posts'
import { expect, test } from '../fixtures/test'

const messages = { en, es, ja, 'pt-BR': ptBR, 'zh-CN': zhCN, 'zh-TW': zhTW }

const articlePath = `/blog/${COMMENT_SUBMIT_AND_VIEW_POST_SLUG}` as const

test.describe('language switching', () => {
  for (const locale of locales) {
    const label = LOCALE_LABELS[locale]
    const sourcePrefix = locale === 'en' ? '/zh-TW' : ''
    const targetPrefix = locale === 'en' ? '' : `/${locale}`
    const sourceMessages = locale === 'en' ? zhTW : en
    const targetMessages = messages[locale]
    const post = allPosts.find((entry) => entry.slug === COMMENT_SUBMIT_AND_VIEW_POST_SLUG && entry.locale === locale)

    test(`switches an article to ${locale} and preserves the language after reloading`, async ({ page }) => {
      expect(post).toBeDefined()

      await page.goto(`${sourcePrefix}${articlePath}`)
      await page.locator('header').getByRole('button', { name: sourceMessages.common_labels_settings }).click()
      await page.getByRole('combobox', { name: sourceMessages.nav_change_language }).click()
      await page.getByRole('option', { name: label, exact: true }).click()

      await expect(page).toHaveURL(`${targetPrefix}${articlePath}`)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      const settings = page.getByRole('dialog', { name: targetMessages.common_labels_settings })
      await expect(settings.getByRole('combobox', { name: targetMessages.nav_change_language })).toHaveText(label)
      await expect(settings.getByRole('combobox', { name: targetMessages.nav_change_language })).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(settings).toBeHidden()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(post?.title ?? '')
      await expect(page.getByText(targetMessages.blog_header_published_on)).toBeVisible()

      await page.reload()

      await expect(page).toHaveURL(`${targetPrefix}${articlePath}`)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(post?.title ?? '')
      await expect(page.getByText(targetMessages.blog_header_published_on)).toBeVisible()
      const canonical = getLocalizedUrl(articlePath, locale)
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical)
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
        'href',
        getLocalizedUrl(articlePath, 'en'),
      )
      await expect(page.locator(`link[hreflang="${locale}"]`)).toHaveAttribute('href', canonical)
      await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article')
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical)
      const image = await page.locator('meta[property="og:image"]').getAttribute('content')
      const imageUrl = new URL(image ?? '')
      expect(imageUrl.searchParams.get('v')?.split('.').at(-1)).toBe(post?.ogVersion)
      imageUrl.search = ''
      expect(imageUrl.href).toBe(getOgImageUrl(articlePath, locale))
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', image ?? '')
      const structured = await page.locator('script[type="application/ld+json"]').allTextContents()
      expect(structured.map((value) => JSON.parse(value))).toContainEqual(
        expect.objectContaining({
          '@type': 'BlogPosting',
          headline: post?.title,
          inLanguage: locale,
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        }),
      )

      await page.locator('header').getByRole('button', { name: targetMessages.common_labels_settings }).click()
      await expect(page.getByRole('combobox', { name: targetMessages.nav_change_language })).toHaveText(label)
    })

    test(`remembers ${locale} when opening an unprefixed page in a new tab`, async ({ page, context }) => {
      await page.goto(`${sourcePrefix}${articlePath}`)
      await page.locator('header').getByRole('button', { name: sourceMessages.common_labels_settings }).click()
      await page.getByRole('combobox', { name: sourceMessages.nav_change_language }).click()
      await page.getByRole('option', { name: label, exact: true }).click()

      await expect(page).toHaveURL(`${targetPrefix}${articlePath}`)
      const settings = page.getByRole('dialog', { name: targetMessages.common_labels_settings })
      await expect(settings.getByRole('combobox', { name: targetMessages.nav_change_language })).toHaveText(label)

      const newPage = await context.newPage()
      await newPage.goto('/blog')

      await expect(newPage).toHaveURL(`${targetPrefix}/blog`)
      await expect(newPage.locator('html')).toHaveAttribute('lang', locale)

      await expect(newPage.getByRole('heading', { level: 1 })).toHaveAccessibleName(targetMessages.nav_blog)

      await newPage.locator('header').getByRole('button', { name: targetMessages.common_labels_settings }).click()
      await expect(newPage.getByRole('combobox', { name: targetMessages.nav_change_language })).toHaveText(label)
    })
  }
})

test('preserves an anonymous guestbook draft across a language change', async ({ page }) => {
  await page.goto('/guestbook')
  await page.getByRole('textbox').fill('Unsent draft')
  await page.locator('header').getByRole('button', { name: en.common_labels_settings }).click()
  await page.getByRole('combobox', { name: en.nav_change_language }).click()
  await page.getByRole('option', { name: LOCALE_LABELS['zh-TW'], exact: true }).click()
  await expect(page).toHaveURL('/zh-TW/guestbook')
  await expect(page.getByRole('combobox', { name: zhTW.nav_change_language })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('textbox')).toHaveValue('Unsent draft')
})
