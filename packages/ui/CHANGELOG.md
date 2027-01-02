## @nelsonlaidev/ui@0.3.0

### Register all Detent components with one stylesheet

**Breaking change.** Detent removes the Vite plugin and individual component stylesheets. Remove the `@nelsonlaidev/ui/vite` import and `detent()` from your Vite configuration. Replace the generated stylesheet import or individual `@nelsonlaidev/ui/styles/*.css` imports with `@nelsonlaidev/ui/components.css` after `@nelsonlaidev/ui/base.css`. Delete the generated file and its ignore rule.

Keep existing typography and Shiki imports. Apps already using `components.css` need no changes.

## @nelsonlaidev/ui@0.2.0

### Add automatic component style detection

Replace `@nelsonlaidev/ui/globals.css` with imports for `tailwindcss`, `@nelsonlaidev/ui/base.css`, and `@nelsonlaidev/ui/components.css`, in that order. Applications using `base.css` must now import Tailwind themselves. Import `@nelsonlaidev/ui/typography.css` and `@nelsonlaidev/ui/shiki.css` separately if needed.

The optional typography stylesheet registers Tailwind Typography with Detent styles and supports size and element modifiers.

Use the new Detent Vite plugin from `@nelsonlaidev/ui/vite` to load styles for imported components and their dependencies. Individual CSS entry points are also available for manual imports.

`Table` now supports `containerProps` for customizing its scroll container.

`lucide-react` is now a peer dependency so applications can share a single installation with Detent. Install `lucide-react@^1.90.0` alongside Detent.

### Fix component behavior and accessibility

Improve form controls, chart formatting, keyboard navigation, toast accessibility, and responsive layouts.

### Add controls for file, color, and number input

Use `FileDrop`, `ColorField`, and `NumberField` for input, `Checkbox` for tasks, and `Progress` and `Meter` for completion and live measurements. Each component has its own import and stylesheet.

Import `Logo` from `@nelsonlaidev/ui/components/logo` or use `@nelsonlaidev/ui/mark.svg`. The Nelson Lai mark retains its separate artwork terms in `ARTWORK.md`.

## @nelsonlaidev/ui@0.1.0

### Introduce Detent for React 19 and Tailwind CSS 4

Import components from `@nelsonlaidev/ui/components/*` and load `@nelsonlaidev/ui/globals.css` for light and dark themes. The package includes TypeScript declarations and the source files Tailwind scans for classes.
