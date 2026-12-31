import type { Locale } from '@/paraglide/runtime'

import { createSeo } from '@nelsonlaidev/seo'

import { ENV } from '@/env'
import { m } from '@/paraglide/messages'
import { baseLocale, locales } from '@/paraglide/runtime'

import { SITE } from './site'
import { getLocalizedUrl, getOgImageUrl } from './url'

export const {
  head: createSeoHead,
  privateHead: createPrivateSeoHead,
  socialTitle,
  alternateLocaleMeta,
  themeMeta,
} = createSeo<Locale>({
  siteName: SITE.name,
  siteUrl: ENV.SITE_URL,
  themeColor: SITE.themeColor,
  defaultLocale: baseLocale,
  locales,
  ogLocales: {
    en: 'en_US',
    'zh-TW': 'zh_TW',
    'zh-CN': 'zh_CN',
    ja: 'ja_JP',
    es: 'es_ES',
    'pt-BR': 'pt_BR',
  },
  getUrl: getLocalizedUrl,
  getImageUrl: getOgImageUrl,
  getImageAlt: ({ pathname, title, description, locale }) =>
    pathname === '/'
      ? m.metadata_home_image_alt({}, { locale })
      : m.metadata_page_image_alt({ title: title ?? SITE.name, description }, { locale }),
})
