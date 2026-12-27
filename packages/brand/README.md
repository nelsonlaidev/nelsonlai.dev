# @nelsonlaidev/brand

Private workspace package for the Nelson Lai website and Storybook. Both apps consume its TypeScript source directly through Vite.

- Import `Logo` from `@nelsonlaidev/brand/logo`. The website also serves [the same SVG](src/mark.svg) at `/mark.svg`.
- Import `ControlPanel`, `PanelArtwork`, and the panel state and controls from `@nelsonlaidev/brand/control-panel`.
- Import `devices` from `@nelsonlaidev/brand/devices` for model codes, artwork paths, and native frame sizes. Navigation uses the default image’s native `size` for NL–01 through NL–06, even when thumbnail dimensions are rounded. The [web app](../../apps/web/src/lib/devices.ts) adds its own routes, actions, and localized labels.
- Import the [projection](src/projections/) for the device and variant you render, such as `@nelsonlaidev/brand/projections/nl04-compact.json`.
- Import `placement` and `projectionMatrix` from `@nelsonlaidev/brand/projection`. Use `placement` to position responsive controls with CSS. Use `projectionMatrix` to map a source rectangle onto the first three projected corners.

## Updating devices

Edit device metadata in the design workshop's `design/devices/manifest.json`. From that repository, review a target with `pnpm design:diff nl04` and publish it locally with `pnpm design:sync nl04`. The [published manifest](src/manifest.json) records the approved catalog for both sites. It includes NL–12, whose full-size images and projections live in the status site. Website builds use only this checkout.

Sync regenerates the [runtime registry](src/devices.ts) from the published manifest. The [generator](../scripts/src/generate-devices.ts) selects the artwork, public paths and frame sizes the portfolio needs. The web app owns routes, translations, and interactions. Keep both the manifest and the generated registry in version control.

To regenerate locally, run `pnpm --filter @nelsonlaidev/scripts devices:generate` from the workspace root. Verify changes with `pnpm --filter @nelsonlaidev/scripts devices:check`, `pnpm --filter @nelsonlaidev/brand typecheck` and `pnpm storybook:build`.

The [MIT License](../../LICENSE) covers first-party code. The mark and artwork retain their [separate terms](../../ASSETS.md).
