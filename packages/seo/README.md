# @nelsonlaidev/seo

Install with `pnpm add @nelsonlaidev/seo`. The optional Vite plugin requires Vite 8.4 or later in the 8.x series.

Use `createSeoHead` and `createPrivateSeoHead` from `@nelsonlaidev/seo` in TanStack Start route heads. Supply the final title, absolute URLs, and localized content. Public pages can include alternate links and structured data. Private pages omit social metadata and request no indexing or link following.

Import `createSitemapResponse` and `createRobotsResponse` from `@nelsonlaidev/seo/server` in server handlers. Sitemap generation uses Node.js streams. For translated pages, pass the same base `pathname` with each published `locale` and its absolute `url`. Custom `allow` rules replace the default `/` rule. Custom `disallow` rules extend the built-in `/_serverFn/` exclusion. Set `disallowAll` to block the entire site.

## Site metadata

Spread `createIconLinks()` into the root route links. Supply your own icons in the public directory. Alternatively, pass an absolute `iconsDir` path to `webManifestPlugin` to serve SVG, PNG, and ICO files from a shared directory. Render the entries from `createThemeColorMeta({ light, dark })` as individual meta elements alongside `HeadContent` so TanStack Router keeps both colors.

Add `webManifestPlugin({ name, themeColor, backgroundColor })` from `@nelsonlaidev/seo/vite` to the Vite plugins. It serves `/site.webmanifest` in development and emits a static file for production. The background defaults to the theme color. Supply maskable PNG icons at `/web-app-manifest-192x192.png` and `/web-app-manifest-512x512.png`.

## Configure a site

Use `createSeo` to set the site name, origin, locale, title format, and social image defaults once. Pass a JSON-LD builder to reuse the resolved page URL, image, description, and language.

```ts
import { createSeo } from '@nelsonlaidev/seo'
import { createWebPage } from '@nelsonlaidev/seo/json-ld'

const seo = createSeo({
  siteName: 'Example',
  siteUrl: 'https://example.com',
  defaultLocale: 'en-US',
  titleTemplate: '%s | Example',
})

const head = seo.head({
  title: 'About',
  description: 'Meet our team.',
  pathname: '/about',
  jsonLd: createWebPage,
  robots: { index: true, follow: true, maxImagePreview: 'large' },
})
```

Set `locales` and `getUrl` together for multilingual sites. Use `ogLocales` to map language codes to regional Open Graph codes. Pass `alternateLocales` on a page to restrict links to published translations. Render `seo.alternateLocaleMeta(links)` and `seo.themeMeta` alongside `HeadContent` to preserve repeated tags.

The default image is a 1200 × 630 WebP under `/og`. Use `imagePath` for a custom asset or `getImageUrl` for localized or versioned images. Use `seo.privateHead` for private pages. Set `disallowAll: true` on the robots response to omit the sitemap and disallow crawling across the site.
