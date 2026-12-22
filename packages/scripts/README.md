# @detent/scripts

Run these commands from the repository root with Node.js 24 and the pinned pnpm version.

## Documentation images

Run `pnpm --filter @detent/scripts readme:check` to check links, headings, dimensions and animation timing. The [illustrations](../../.github/images/) are included.

To refresh the two notification email previews, follow the [local setup](../../docs/development.md), run `pnpm --filter @detent/scripts exec playwright install chromium` and then `pnpm --filter @detent/scripts readme:images`.

## Spotify

Use the [local authorization guide](../../docs/development.md#spotify) for `pnpm --filter @detent/scripts spotify:auth`. Keep credentials out of generated assets and source control.
