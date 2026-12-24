# Detent · @detent/ui

![NL–11 control panel on the design page](../../.github/images/detent.webp)

## Integrate Detent

This package supplies React components and Panda CSS styles to the web app and Storybook. Import components using the existing import paths and load `@detent/ui/globals.css` once. Set `data-theme` on the document root so portals inherit the active palette. Pass translated labels through `UIProvider`.

Use native semantics where possible and let Base UI manage focus, selection, and dismissal for interactive controls.

[Storybook](../../apps/storybook/README.md)

## Style a component

The Detent build generates Panda helpers in `styled-system` and a design system manifest in `dist/panda`. The web app and Storybook load the manifest through `designSystem: '@detent/ui'` and scan their own source for CSS. Run `pnpm --filter @detent/ui build` from the repository root to regenerate the artifacts directly.

While editing Detent alongside Storybook, run `pnpm exec turbo watch build --filter=@detent/ui` in a second terminal to keep the helpers and manifest up to date.

Use `css` from `@detent/ui/css` for local styles. Compose style objects with `css(base, overrides)` and use `css.raw` for reusable objects. Use `cx` to join existing class names. It does not resolve conflicting declarations.

Keep component variants in [recipes](src/theme/recipes.ts) and coordinated parts in [slot recipes](src/theme/slot-recipes.ts). Import them from `@detent/ui/recipes`. The utilities layer lets a caller override recipe defaults.

For a value selected at runtime, use `token.var` from `@detent/ui/tokens` to read a typed CSS variable. The [geometry story](../../apps/storybook/stories/foundations.stories.tsx) uses this for its radius samples.

## Change a control

1. Find the [component](src/components/) and its [story](../../apps/storybook/stories/). Keep behavior in the component and demo state in the story.
2. Check the Panda tokens and [shared palette](src/theme/semantic-tokens/colors.ts) before adding a token. Verify both themes and a narrow viewport.
3. Exercise the keyboard path, including focus return after dismissal. For NL–11, check the dial, slider and switch against the [projection](src/components/control-panel/nl11.json).
