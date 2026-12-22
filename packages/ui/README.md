# Detent · @detent/ui

![NL–11 control panel on the design page](../../.github/images/detent.webp)

## Integrate Detent

This package supplies React components and Tailwind CSS styles to the web app and Storybook. Import components using the existing import paths and load `@detent/ui/globals.css` once. Set `data-theme` on the document root so portals inherit the active palette. Pass translated labels through `UIProvider`.

Use native semantics where possible and let Base UI manage focus, selection, and dismissal for interactive controls.

[Storybook](../../apps/storybook/README.md)

## Change a control

1. Find the [component](src/components/) and its [story](../../apps/storybook/stories/). Keep behavior in the component and demo state in the story.
2. Check [shared styles](src/styles/globals.css) before adding a token. Verify both themes and a narrow viewport.
3. Exercise the keyboard path, including focus return after dismissal. For NL–11, check the dial, slider and switch against the [projection](src/components/control-panel/nl11.json).
