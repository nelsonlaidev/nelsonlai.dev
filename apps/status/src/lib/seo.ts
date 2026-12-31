import { createSeo } from '@nelsonlaidev/seo'
import { createPerson, createWebPage } from '@nelsonlaidev/seo/json-ld'

import { ENV } from '@/env'

import { SITE } from './site'

export const seo = createSeo({
  siteName: SITE.name,
  siteUrl: ENV.SITE_URL,
  defaultLocale: 'en',
  titleTemplate: '%s',
  themeColor: SITE.themeColor,
})

const author = createPerson({ name: SITE.name, url: 'https://nelsonlai.dev/' })

export function createSeoHead() {
  const head = seo.head({
    title: SITE.title,
    description:
      'Check live availability, response times, 24-hour uptime, and recent incidents for Nelson Lai’s websites and developer tools.',
    pathname: '/',
    imageAlt: 'Nelson Lai service status with an orange waveform on the NL–12 Signal Monitor.',
    jsonLd: (page) => createWebPage({ ...page, author }),
  })

  return {
    ...head,
    meta: [...head.meta, { name: 'twitter:site', content: '@nelsonlaidev' }],
  }
}
