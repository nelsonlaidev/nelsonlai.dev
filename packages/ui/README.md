# Detent · @nelsonlaidev/ui

Detent provides React 19 components and Tailwind CSS 4 styles. Import components by subpath. The package includes ESM, TypeScript declarations, and the source files Tailwind scans for classes.

## Install

In a React 19 project with a Tailwind CSS 4 build step, install Detent and its icon dependency. Detent uses `lucide-react` as a peer so your app and the components can share one copy.

```sh
pnpm add @nelsonlaidev/ui tailwindcss@4 lucide-react@^1.90.0
```

Import Tailwind once in your application stylesheet, then load Detent's base styles and register the components you use. This example includes all components.

```css
@import 'tailwindcss';
@import '@nelsonlaidev/ui/base.css';
@import '@nelsonlaidev/ui/components.css';
```

`base.css` defines Detent's theme, variants, utilities, animations, and base styles. Your application controls Preflight and source detection through its Tailwind import. If you use `source(none)`, register your application files with `@source` relative to the stylesheet.

## Detect components with Vite

With Node.js 24 and Vite 8.4, register the optional Detent plugin before Tailwind in `vite.config.ts`.

```ts
import { detent } from '@nelsonlaidev/ui/vite'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [detent(), tailwindcss()],
})
```

In `src/styles/index.css`, replace the `components.css` import with `./ui.generated.css`. Add `src/styles/ui.generated.css` to `.gitignore`. Vite generates it on startup and updates it as imports change.

```css
@import 'tailwindcss';
@import '@nelsonlaidev/ui/base.css';
@import './ui.generated.css';
```

The plugin scans JavaScript and TypeScript files under `src` for component imports, re-exports, and literal dynamic imports. It skips type-only imports, tests, and Storybook stories. All matching files count, even if a route never loads them. Each component includes its internal dependencies. Use a manual style import for a computed module path.

Set `sources` to include shared code, for example `detent({ sources: ['src', '../../packages/devices/src'] })`. The source directories and optional `output` file path are relative to the Vite root. Keep your app's Tailwind `@source` directives for its own classes.

Removing the last import of a component removes its entry from the generated file. Tailwind can retain previously generated utilities during development. Use a fresh production build to measure the final CSS size.

## Load styles for selected components manually

For a smaller stylesheet, replace `components.css` with one style import per component module you use. Keep these imports in the same CSS file so Tailwind can compile all the utilities together.

```css
@import 'tailwindcss';
@import '@nelsonlaidev/ui/base.css';
@import '@nelsonlaidev/ui/styles/input.css';
@import '@nelsonlaidev/ui/styles/toast.css';
```

Each `styles/*.css` entry registers the component and its dependencies with Tailwind. For example, Toast includes Button and Spinner. When you add a component import in JavaScript, add its matching CSS import here too.

## Style articles and code

Import either stylesheet after `base.css` as needed. Component imports do not load these styles.

```css
@import '@nelsonlaidev/ui/typography.css';
@import '@nelsonlaidev/ui/shiki.css';
```

- `@nelsonlaidev/ui/typography.css` registers [Tailwind Typography](https://github.com/tailwindlabs/tailwindcss-typography) with Detent colors, headings, and inline code styles. Use `prose` on the article and `not-prose` on embedded examples. Size and element modifiers such as `md:prose-lg` and `prose-a:font-semibold` work without a separate plugin installation.
- `@nelsonlaidev/ui/shiki.css` styles Shiki output, including highlighted lines and diffs. Configure the highlighter separately.

## Render a component

Import your application stylesheet at the root. Components include English accessibility labels and work without a provider.

```tsx
import './app.css'

import { Button } from '@nelsonlaidev/ui/components/button'

export function App() {
  return (
    <Button type='button' variant='outline'>
      Save
    </Button>
  )
}
```

To customize labels for a subtree, import `UIProvider` from `@nelsonlaidev/ui/components/ui-provider` and pass only the translations you need. For example, `translations={{ loading: 'Loading projects' }}` changes the default spinner label. Explicit component labels take precedence. Missing keys inherit from the nearest provider that defines them, then fall back to English.

Set `data-theme="light"` or `data-theme="dark"` on the HTML element so dialogs and other portaled controls inherit the palette. For server rendering, apply `detentThemeProps(theme)` to the HTML element. To switch themes in the browser, call `applyDetentTheme(document.documentElement, theme)`. Both helpers are exported by `@nelsonlaidev/ui/components/ui-provider`.

For managed theme state with `light`, `dark`, and `system` modes, wrap your app in `ThemeProvider` and call `useTheme` from `@nelsonlaidev/ui/components/theme-provider`. To avoid a flash of the wrong theme before hydration, inline `getThemeScript()` in `<head>`:

```tsx
import { getThemeScript, ThemeProvider } from '@nelsonlaidev/ui/components/theme-provider'
import { detentThemeProps } from '@nelsonlaidev/ui/components/ui-provider'

// In your document root:
;<html lang='en' {...detentThemeProps('light')} suppressHydrationWarning>
  <head>
    <script>{getThemeScript()}</script>
  </head>
  <body>
    <ThemeProvider>{children}</ThemeProvider>
  </body>
</html>
```

Use `cn` from `@nelsonlaidev/ui/cn` to merge Tailwind classes. Import `buttonVariants` from `@nelsonlaidev/ui/components/button-styles` to apply the button styles to an existing element.

## Keyboard scrolling for wide tables

When a table overflows horizontally, Detent makes its scroll area reachable with Tab and supports the left and right arrow keys. The scroll area uses the table's accessible name. Use `containerProps` to customize its attributes, styles, or ref independently of the native table.

```tsx
import { Table } from '@nelsonlaidev/ui/components/table'

export function InventoryTable() {
  return (
    <Table caption='Local component inventory' className='min-w-lg' containerProps={{ className: 'rounded-none' }}>
      <tbody>
        <tr>
          <th scope='row'>Button</th>
          <td>Actions</td>
          <td>8 examples</td>
        </tr>
      </tbody>
    </Table>
  )
}
```

## Tool controls

Import each component from its own module. The [interactive examples](https://ui.nelsonlai.dev/#components) include the complete source.

| Component   | Import path                                | Usage                                                                             |
| ----------- | ------------------------------------------ | --------------------------------------------------------------------------------- |
| FileDrop    | `@nelsonlaidev/ui/components/file-drop`    | Choose or drop local files and handle accepted files with `onFiles`.              |
| ColorField  | `@nelsonlaidev/ui/components/color-field`  | Edit a controlled six-digit hex color using a swatch or text.                     |
| NumberField | `@nelsonlaidev/ui/components/number-field` | Keep the input string until the application is ready to parse it.                 |
| Checkbox    | `@nelsonlaidev/ui/components/checkbox`     | Set `checked`, `defaultChecked`, or `indeterminate` and handle `onCheckedChange`. |
| Progress    | `@nelsonlaidev/ui/components/progress`     | Omit `value` while the total is unknown.                                          |
| Meter       | `@nelsonlaidev/ui/components/meter`        | Use a native meter ref for frequent updates.                                      |
| Logo        | `@nelsonlaidev/ui/components/logo`         | Render the Nelson Lai mark on light and dark surfaces.                            |

## License

The software is MIT licensed. Copyright © 2026 Nelson Lai. The Nelson Lai logo in `Logo` and `@nelsonlaidev/ui/mark.svg` retains [separate artwork terms](ARTWORK.md). The package includes the license and component source. See the [project notices](https://github.com/nelsonlaidev/nelsonlai.dev/blob/main/NOTICE.md).
