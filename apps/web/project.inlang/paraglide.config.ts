import { defineConfig } from '@inlang/paraglide-js'

import { baseLocale, locales } from './settings.json'

const nonBaseLocales = locales.filter((locale) => locale !== baseLocale)

export default defineConfig({
  outdir: './src/paraglide',
  outputStructure: 'message-modules',
  emitTsDeclarations: true,
  strategy: ['cookie', 'preferredLanguage', 'url', 'baseLocale'],
  routeStrategies: [
    { match: '/api/:path(.*)?', exclude: true },
    { match: '/_serverFn/:path(.*)?', exclude: true },
    { match: '/health', exclude: true },
    { match: '/robots.txt', exclude: true },
    { match: '/sitemap.xml', exclude: true },
    // A share preview's explicit base language takes precedence over browser preferences.
    { match: `/*\\?previewLocale=${baseLocale}`, strategy: ['url'] },
    { match: '/rss.xml', strategy: ['baseLocale'] },
    { match: '/og/image.jpg', strategy: ['url'] },
    { match: '/og/:path(.*)/image.jpg', strategy: ['url'] },
    { match: '/og/image.webp', strategy: ['url'] },
    { match: '/og/:path(.*)/image.webp', strategy: ['url'] },
    {
      match: `/:locale(${nonBaseLocales.join('|')}){/:path(.*)}?`,
      strategy: ['url', 'cookie', 'preferredLanguage', 'baseLocale'],
    },
  ],
  urlPatterns: [
    {
      pattern: '/',
      localized: locales.map((locale): [string, string] => [locale, locale === baseLocale ? '/' : `/${locale}`]),
    },
    {
      pattern: '/:path(.*)?',
      localized: [
        ...nonBaseLocales.map((locale): [string, string] => [locale, `/${locale}/:path(.*)?`]),
        [baseLocale, '/:path(.*)?'],
      ],
    },
  ],
})
