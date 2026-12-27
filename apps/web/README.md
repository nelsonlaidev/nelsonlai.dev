# @nelsonlaidev/web

This TanStack Start application serves the portfolio, blog, guestbook, and account and admin pages on nelsonlai.dev.

## Work on a page

Follow the [local setup](../../docs/development.md), then run `pnpm dev` from the repository root.

- Start in [routes](src/routes/) for loaders, metadata and page composition.
- Follow imports into [features](src/features/) for domain behavior and [components](src/components/) for shared controls.
- For a change to NL–01, inspect the [instrument](src/routes/_main/-components/home/instrument.tsx) alongside the [projection data](../../packages/brand/src/projections/nl01.json). Check pointer and keyboard input in both themes.
- For a post, follow the [publishing instructions](#publishing-a-post) and check its [video cover](src/components/mdx/video-cover.tsx) at phone width.

Run `pnpm --filter @nelsonlaidev/web typecheck` and `pnpm --filter @nelsonlaidev/web test:unit` before reviewing the change in a browser.

## Sharing images

Open `/brand` to check an image, switch languages, or download a JPEG. The preview uses the same 1200 × 630 WebP URL as social metadata. The server renders cards with Takumi, local fonts, and the site's device artwork. The home scene in `src/features/og/home.webp` is a text-free render.

### Publishing a post

Set an optional `topic` in the English post front matter. Choose `testing`, `design`, `dev`, or `notes` (the default). The site and sharing card use the same cartridge. Omit `cartridge` to derive its label from the English title and its appearance from the topic. Translations inherit these settings and may override individual fields.

```yaml
topic: testing
cartridge:
  lines: ['Better Auth', 'E2E Testing']
  color: '#ff632d'
  icon: testing
```

Use two nonempty lines of up to 18 characters each, a six-digit hex color, and an icon from the topic list. The article title, description, date, and reading time come from the post. A project without custom artwork uses a keycap.

### Delivery

The localized route serves `/og/blog/{slug}/image.webp` and `image.jpg`. The legacy `?locale=` override still works. Rebuild after changing content, messages, or artwork. The build selects the required CJK font subsets and versions the image URLs. Content cards append a revision for the document or the current blog cover. Each server process caches up to 48 completed images and shares concurrent renders. Development bypasses the cache.

Check a published post in each supported language after changing the templates. Unknown or unpublished entries should return 404. If rendering fails, the route logs the error and returns an uncached logo image. A 200 response with `Cache-Control: no-store` in production indicates that fallback.
