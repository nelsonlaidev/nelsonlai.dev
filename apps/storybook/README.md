# Detent · Storybook

[Detent](../../packages/ui/) is the shared UI library. Use this catalog to isolate a component before checking it on a real page.

## Preview

Run `pnpm storybook` from the repository root to watch the UI package and open the catalog on port 6006. Run `pnpm storybook:build` to generate a static preview. Both commands compile Tailwind CSS from the stories, Detent components and brand components.

## Review a component

Start with **Detent / Overview / Workbench**. Choose System, Light, or Dark for the manager, Docs, and stories. Use the canvas override to inspect a contrasting theme. Adjust the props in **Button / Playground**, and check **Select / Responsive** and **Dropdown menu / Narrow viewport** at 320px. Use the controls in the examples to test interactions.

Import the logo and NL–11 controls from [the private devices package](../../packages/devices/). The catalog also uses the workspace versions of `@nelsonlaidev/ui` and `@nelsonlaidev/utils`. Use synthetic data in examples.

Check Tab order, Escape and focus return for overlays. Verify translated labels at narrow widths, then repeat the interaction in [the web app](../web/).
