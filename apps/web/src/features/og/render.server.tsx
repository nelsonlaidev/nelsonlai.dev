import type { PostSummary } from '@/features/posts/types'
import type { Locale } from '@/paraglide/runtime'
import type { CardContent } from './card.server'

import { Logo } from '@nelsonlaidev/ui/components/logo'
import { render } from 'takumi-js'

import { findPage } from '@/features/pages/pages.server'
import { findPost, listPosts } from '@/features/posts/posts.server'
import { findProject } from '@/features/projects/projects.server'
import { devices } from '@/lib/devices'
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from '@/lib/og'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'

import { articleArtwork, pageArtwork, projectModel } from './artwork.server'
import { Card, cardLayout } from './card.server'
import { cardFonts } from './fonts.server'
import { sharePages } from './pages'

async function shareContent(
  path: string,
  locale: Locale,
  article?: PostSummary,
): Promise<(CardContent & { revision?: string }) | null> {
  if (path.startsWith('blog/')) {
    const post = findPost(path.slice(5), locale)
    if (!post) return null
    const { stamp, accent, artwork, label } = await articleArtwork(post)
    return {
      id: `article-${post.slug}`,
      revision: post.ogVersion,
      title: post.title,
      description: post.description,
      section: m.nav_blog({}, { locale }),
      detail: `${stamp}   /   ${m.blog_minutes({ minutes: post.minutes }, { locale })}`,
      accent,
      label,
      artwork,
    }
  }
  if (path.startsWith('projects/')) {
    const project = findProject(path.slice(9), locale)
    if (!project) return null
    return {
      id: `project-${project.slug}`,
      revision: project.ogVersion,
      title: project.title,
      description: project.description,
      section: m.nav_projects({}, { locale }),
      detail: project.techstack.slice(0, 3).join(' · '),
      artwork: await projectModel(project),
    }
  }
  const page = sharePages(locale).find((item) => item.path === `/${path}`)
  if (!page) return null
  const legal = path === 'terms' || path === 'privacy' ? findPage(path, locale) : null
  const error = path === '404' || path === '500'
  const cover = article ? await articleArtwork(article) : null
  const model = error
    ? devices.nl08
    : Object.values(devices).find((instrument) => 'to' in instrument && instrument.to === page.path)
  return {
    id: path,
    revision: article?.ogVersion ?? legal?.ogVersion,
    title: error ? path : page.title,
    description: error ? page.title : (legal?.description ?? page.description ?? page.title),
    detail: model?.code ?? SITE.domain,
    artwork: cover?.artwork ?? (await pageArtwork(path)),
    label: cover?.label,
  }
}

async function renderShareImage(path: string, locale: Locale, format: 'webp' | 'jpeg', article?: PostSummary) {
  const options = {
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    ...(format === 'jpeg' ? { format, quality: 91 } : { format, quality: 90 }),
    lang: locale,
    emoji: 'from-font',
  } as const
  if (!path) {
    const { default: cover } = await import('./home.webp?inline')
    const subtitle = m.brand_home_subtitle({}, { locale })
    const location = m.common_hong_kong({}, { locale })
    const { fonts, fontFamily } = await cardFonts(locale, subtitle + location)
    const image = await render(
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          backgroundColor: '#09090b',
          fontFamily,
          color: '#fafafa',
        }}
      >
        <img src={cover} width={1200} height={630} alt='' style={{ position: 'absolute', inset: 0 }} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'linear-gradient(90deg,rgba(9,9,11,.98),rgba(11,11,13,.93) 37%,rgba(16,16,18,0) 60%)',
          }}
        />
        <Logo variant='dark' width={68} height={48} style={{ position: 'absolute', left: 68, top: 62 }} />
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            position: 'absolute',
            left: 60,
            top: 219,
            fontSize: 98,
            fontWeight: 600,
            letterSpacing: '-0.054em',
            lineHeight: 1.25,
          }}
        >
          {SITE.author}
          <span style={{ width: 15, height: 15, borderRadius: 3, backgroundColor: '#ff561c', marginLeft: 5 }} />
        </div>
        <div
          style={{ position: 'absolute', left: 67, top: 340, fontSize: 39, fontWeight: 450, letterSpacing: '-0.035em' }}
        >
          {subtitle}
        </div>
        <div
          style={{ position: 'absolute', left: 68, top: 398, fontSize: 32, color: '#c1c1c3', letterSpacing: '-0.02em' }}
        >
          {location}
        </div>
        <div
          style={{ position: 'absolute', left: 68, top: 546, fontFamily: 'Geist Mono', fontSize: 22, fontWeight: 500 }}
        >
          {SITE.domain}
        </div>
      </div>,
      { ...options, fonts },
    )
    return { image, revision: undefined }
  }

  const content = await shareContent(path, locale, article)
  if (!content) return null

  const { fonts, fontFamily } = await cardFonts(
    locale,
    [content.title, content.description, content.section, content.detail, content.label].join(' '),
  )
  const layout = await cardLayout(content, locale, fonts, fontFamily)
  const image = await render(<Card content={content} layout={layout} fontFamily={fontFamily} />, { ...options, fonts })
  return { image, revision: content.revision }
}

// Cache the promise so concurrent crawlers share one render. Never keep misses
// or failed renders. Published content and templates are fixed for this build.
const images = new Map<string, ReturnType<typeof renderShareImage>>()

export async function getShareImage(path: string, locale: Locale, format: 'webp' | 'jpeg') {
  // A scheduled article can become the cover without another deployment.
  const article = path === 'blog' ? listPosts(locale, 1)[0] : undefined
  if (import.meta.env.DEV) return renderShareImage(path, locale, format, article)

  const key = JSON.stringify([path, locale, format, article?.ogVersion])
  const cached = images.get(key)
  if (cached) {
    images.delete(key)
    images.set(key, cached)
    return cached
  }

  const pending = renderShareImage(path, locale, format, article)
  images.set(key, pending)
  if (images.size > 128) {
    const oldest = images.keys().next().value
    if (oldest) images.delete(oldest)
  }

  try {
    const image = await pending
    if (!image && images.get(key) === pending) images.delete(key)
    return image
  } catch (error) {
    if (images.get(key) === pending) images.delete(key)
    throw error
  }
}
