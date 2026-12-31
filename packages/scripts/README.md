# @nelsonlaidev/scripts

Run these commands from the repository root with Node.js 24 and the pinned pnpm version.

## Device artwork

The design workshop runs the [generator](src/generate-devices.ts) during device sync. To rebuild the [device registry](../devices/src/devices.ts) from the [published manifest](../devices/src/manifest.json) locally, run `pnpm --filter @nelsonlaidev/scripts devices:generate`.

Run `pnpm --filter @nelsonlaidev/scripts devices:check` after updating device metadata, images, thumbnails, or [projections](../devices/src/projections/). The check rejects a stale registry, then validates the portfolio images and projections listed in the manifest, including all slides, thumbnails, pressed states and panel parts. It checks the NL–11 body against its exported dimensions and the controls against the original camera size. NL–12 checks cover the portfolio thumbnail and both Status layouts. The check leaves the working tree untouched.

## Supported languages

Edit the base locale and language list in [Inlang settings](../../apps/web/project.inlang/settings.json). Run `pnpm --filter @nelsonlaidev/scripts locales:generate` and commit the [generated API locales](../api/src/locales.ts) with the settings. The web build checks that the two match. Run `pnpm i18n:check` to check translations.

## Documentation images

Run `pnpm --filter @nelsonlaidev/scripts readme:check` to check links, headings, dimensions and animation timing. The [illustrations](../../.github/images/) are included.

To refresh the two notification email previews, follow the [local setup](../../docs/development.md), run `pnpm --filter @nelsonlaidev/scripts exec playwright install chromium` and then `pnpm --filter @nelsonlaidev/scripts readme:images`.

## Spotify

Use the [local authorization guide](../../docs/development.md#spotify) for `pnpm --filter @nelsonlaidev/scripts spotify:auth`. Keep credentials out of generated assets and source control.

## Package releases

Run `pnpm tegami` to create a changelog entry or `pnpm tegami --help` to list commands. The [publish workflow](../../.github/workflows/publish.yml) runs `pnpm tegami ci` using the [release configuration](src/tegami.ts).
