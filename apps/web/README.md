# @nelsonlaidev/web

This TanStack Start application serves the portfolio, blog, guestbook, and account and admin pages on nelsonlai.dev.

## Backend

Define procedures in the [domain routers](src/server/api/routers/). Use [request context](src/server/api/context.ts) for the session, headers, and guestbook identity. Keep cache keys, expiration times, and feature-specific rate limits with their callers. Put schemas used by the browser in [shared schemas](src/schemas/).

See the [database guide](src/server/db/) for migrations and the [email guide](src/server/email/) for delivery and previews. Configure Spotify with the [local authorization guide](../../docs/development.md#spotify). Edit supported languages in [Inlang settings](project.inlang/settings.json) and run `pnpm i18n:check` to check translations.

## Work on a page

Follow the [local setup](../../docs/development.md), then run `pnpm dev` from the repository root.

- Start in [routes](src/routes/) for loaders, metadata and page composition.
- Follow imports into [features](src/features/) for domain behavior and [components](src/components/) for shared controls.
- Import Detent components from `@nelsonlaidev/ui/components/*`. The [website stylesheet](src/styles/index.css) imports Detent’s `components.css` to register all component sources with Tailwind.
- For a change to NL–01, inspect the [instrument](src/routes/_main/-components/home/instrument.tsx) alongside the [projection data](../../packages/devices/src/projections/nl01.json). Check pointer and keyboard input in both themes.
- For a post, follow the [publishing instructions](#publishing-a-post) and check its [video cover](src/components/mdx/video-cover.tsx) at phone width.

Run `pnpm --filter @nelsonlaidev/web typecheck` and `pnpm --filter @nelsonlaidev/web test:unit` before reviewing the change in a browser.

## Sharing images

Open `/brand` to check an image, switch languages, or download the image. The preview and download use the same 1200 × 630 WebP URL as social metadata. The server renders cards with Takumi, local fonts, and the site's device artwork. The home scene in `src/features/og/home.webp` is a text-free render.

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

The localized route serves `/og/blog/{slug}/image.webp`. Choose the locale with the URL prefix. The image route ignores `?locale=`. Rebuild after changing content, messages, or artwork. The build selects the required CJK font subsets and versions the image URLs. Content cards append a revision for the document or the current blog cover. Each server process keeps up to 128 render promises, including in-progress renders shared by concurrent requests. Development bypasses the cache.

Check a published post in each supported language after changing the templates. Unknown or unpublished entries should return 404.

## Homepage transfer budget

Use 350 KiB gzip as the review threshold for the largest initial JavaScript entry and 425 KiB for all JavaScript transferred on a cold mobile homepage. Measure the production preview with a fresh browser profile at 390 CSS pixels, device scale 1, and the network cache disabled. Check the transfer totals before interacting. Record the build environment, including whether monitoring is enabled.

Inspect the matching source map before moving code. React, routing, hydration, and initial error capture must be ready at startup. Keep syntax grammars, the code playground, command search, and account settings out of the initial request list. Verify that opening these features still works after splitting a chunk.

## MDX pipeline

[Content Collections](content-collections.ts) compiles posts and pages with the [MDX plugins](src/lib/mdx/index.ts). The [heading plugin](src/lib/mdx/remark/remark-headings.ts) assigns IDs and builds the table of contents. Check that links still match repeated headings after changing it.

The [rehype plugins](src/lib/mdx/rehype/) highlight fenced and inline code. Keep the [Shiki themes](src/lib/mdx/theme.ts) separate from the compiler so [comment code blocks](src/features/comments/comment-code-block.tsx) can import the dark theme directly.

### Video covers

Place the video in `apps/web/public/videos/` and include a title and tape number in the post.

```mdx
<Video src='/videos/demo.mp4' title='React + Vite' number={2} duration={8} />
```

Use `shortTitle` to shorten the tape label or `artwork` to supply a custom cover. Serve video files from the site's own origin. Set `duration` in seconds to show the length before playback. For videos shared by translations, update `videoDurations` in [video.tsx](src/components/mdx/video.tsx) when adding or replacing a file. The `duration` prop overrides the shared value. Once metadata loads, the player uses the actual duration.

For silent clips, add `silent` and provide a text alternative in `description`. Use `native` for browser controls. See the [Video component](src/components/mdx/video.tsx) for all options.
