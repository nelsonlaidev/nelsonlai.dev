---
packages:
  npm:@nelsonlaidev/ui: minor
---

### Register all Detent components with one stylesheet

**Breaking change.** Detent removes the Vite plugin and individual component stylesheets. Remove the `@nelsonlaidev/ui/vite` import and `detent()` from your Vite configuration. Replace the generated stylesheet import or individual `@nelsonlaidev/ui/styles/*.css` imports with `@nelsonlaidev/ui/components.css` after `@nelsonlaidev/ui/base.css`. Delete the generated file and its ignore rule.

Keep existing typography and Shiki imports. Apps already using `components.css` need no changes.
