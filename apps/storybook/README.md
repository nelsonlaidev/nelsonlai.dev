# Detent · Storybook

[Detent](../../packages/ui/) is the shared UI library. Use this catalog to isolate a component before checking it on a real page.

## Preview

Run `pnpm storybook` from the repository root to open the catalog on port 6006. Run `pnpm storybook:build` to generate a static preview. The static build compiles Detent first. The dev command expects the Detent helpers and design-system manifest to already exist.

## Review a component

Start with **Detent / Overview / Workbench**. Choose System, Light, or Dark for the manager, Docs, and stories. Use the canvas override to inspect a contrasting theme. Adjust the props in **Button / Playground**, and check **Select / Responsive** and **Dropdown menu / Narrow viewport** at 320px. Use the controls in the examples to test interactions.

The catalog uses the workspace versions of `@detent/ui` and `@detent/utils`. Use synthetic data in examples.

Check Tab order, Escape and focus return for overlays. Verify translated labels at narrow widths, then repeat the interaction in [the web app](../web/).
