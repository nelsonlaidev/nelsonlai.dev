# Detent · @nelsonlaidev/ui

Detent provides React 19 components and Tailwind CSS 4 styles. Import components by subpath. The package includes ESM, TypeScript declarations, and the source files Tailwind scans for classes.

## Install

In a React 19 project with a Tailwind CSS 4 build step, install the package and its styles.

```sh
pnpm add @nelsonlaidev/ui tailwindcss@4
```

Import the stylesheet once from your application CSS. It loads Tailwind, including Preflight, and scans Detent. In this example, the stylesheet lives in `src/`. Adjust the source path to include your application files.

```css
@import '@nelsonlaidev/ui/globals.css';

@source './**/*.{ts,tsx}';
```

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

## License

MIT. Copyright © 2026 Nelson Lai. The package includes the license and component source. See the [project notices](https://github.com/nelsonlaidev/nelsonlai.dev/blob/main/NOTICE.md).
