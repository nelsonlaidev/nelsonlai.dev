# Detent · @nelsonlaidev/ui

Detent provides React 19 components and Tailwind CSS 4 styles. Import components by subpath. The package includes ESM, TypeScript declarations, and the source files Tailwind scans for classes.

## Install

In a React 19 project with a Tailwind CSS 4 build step, install Detent and its icon dependency. Detent uses `lucide-react` as a peer so your app and the components can share one copy.

```sh
pnpm add @nelsonlaidev/ui tailwindcss@4 lucide-react@^1.90.0
```

Import the stylesheet once from your application CSS. It loads Tailwind, including Preflight, and scans Detent. In this example, the stylesheet lives in `src/`. Adjust the source path to include your application files.

```css
@import '@nelsonlaidev/ui/globals.css';

@source './**/*.{ts,tsx}';
```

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

Replace the `globals.css` import in `src/styles/index.css` with the following imports. Add `src/styles/ui.generated.css` to `.gitignore`. Vite generates it on startup and updates it as imports change.

```css
@import '@nelsonlaidev/ui/base.css';
@import './ui.generated.css';

@source '../**/*.{ts,tsx}';
```

The plugin scans JavaScript and TypeScript files under `src` for component imports, re-exports, and literal dynamic imports. It skips type-only imports, tests, and Storybook stories. All matching files count, even if a route never loads them. Each component includes its internal dependencies. Use a manual style import for a computed module path.

Set `sources` to include shared code, for example `detent({ sources: ['src', '../../packages/brand/src'] })`. The source directories and optional `output` file path are relative to the Vite root. Keep your app's Tailwind `@source` directives for its own classes.

Removing the last import of a component removes its entry from the generated file. Tailwind can retain previously generated utilities during development. Use a fresh production build to measure the final CSS size.

## Load styles for selected components manually

For a smaller stylesheet, replace the `globals.css` import with `base.css` and one style import per component module you use. Keep these imports in the same CSS file so Tailwind can compile all the utilities together.

```css
@import '@nelsonlaidev/ui/base.css';
@import '@nelsonlaidev/ui/styles/input.css';
@import '@nelsonlaidev/ui/styles/toast.css';

@source './**/*.{ts,tsx}';
```

`base.css` loads Tailwind, Preflight, and the Detent theme. Each `styles/*.css` entry registers the component and its dependencies with Tailwind. For example, Toast includes Button and Spinner. When you add a component import in JavaScript, add its matching CSS import here too.

For articles, add `@nelsonlaidev/ui/typography.css` for `.prose` and `@nelsonlaidev/ui/shiki.css` for highlighted code. Both are included in `globals.css`.

## Render a component

Import your application stylesheet at the root. Wrap the app in `UIProvider` to supply accessible labels for controls that need them. Translate these strings for each supported locale.

```tsx
import './app.css'

import { Button } from '@nelsonlaidev/ui/components/button'
import { UIProvider } from '@nelsonlaidev/ui/components/ui-provider'

const translations = {
  loading: 'Loading',
  notifications: 'Notifications',
  close: 'Close',
  treeView: 'Files',
  sidebarTitle: 'Navigation',
  sidebarDescription: 'Browse the available pages.',
  toggleSidebar: 'Toggle navigation',
}

export function App() {
  return (
    <UIProvider translations={translations}>
      <Button type='button' variant='outline'>
        Save
      </Button>
    </UIProvider>
  )
}
```

Set `data-theme="light"` or `data-theme="dark"` on the HTML element so dialogs and other portaled controls inherit the palette. For server rendering, apply `detentThemeProps(theme)` to the HTML element. To switch themes in the browser, call `applyDetentTheme(document.documentElement, theme)`. Both helpers are exported by `@nelsonlaidev/ui/components/ui-provider`.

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

## License

MIT. Copyright © 2026 Nelson Lai. The package includes the license and component source. See the [project notices](https://github.com/nelsonlaidev/nelsonlai.dev/blob/main/NOTICE.md).
