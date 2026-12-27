# @nelsonlaidev/brand

Private workspace package for the Nelson Lai website and Storybook. Both apps consume its TypeScript source directly through Vite.

- Import `Logo` from `@nelsonlaidev/brand/logo`. The website also serves [the same SVG](src/mark.svg) at `/mark.svg`.
- Import `ControlPanel`, `PanelArtwork`, and the panel state and controls from `@nelsonlaidev/brand/control-panel`. Keep the NL–11 images and projection together in [src/control-panel](src/control-panel/).
- Import `devices` from `@nelsonlaidev/brand/devices` for model codes, public image paths, and aspect ratios. The [web app](../../apps/web/src/lib/devices.ts) adds its own routes, actions, and localized labels.

The design workshop maintains the original models and approved exports. When a device changes, check the runtime metadata against the workshop manifest. The website hosts the public image paths. Run `pnpm --filter @nelsonlaidev/brand typecheck` and `pnpm storybook:build` from the workspace root.

The [MIT License](../../LICENSE) covers first-party code. The mark and artwork retain their [separate terms](../../ASSETS.md).
