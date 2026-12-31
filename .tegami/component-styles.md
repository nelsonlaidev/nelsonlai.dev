---
packages:
  npm:@nelsonlaidev/ui: minor
---

### Add automatic component style detection

Replace `@nelsonlaidev/ui/globals.css` with imports for `tailwindcss`, `@nelsonlaidev/ui/base.css`, and `@nelsonlaidev/ui/components.css`, in that order. Applications using `base.css` must now import Tailwind themselves. Import `@nelsonlaidev/ui/typography.css` and `@nelsonlaidev/ui/shiki.css` separately if needed.

The optional typography stylesheet registers Tailwind Typography with Detent styles and supports size and element modifiers.

Use the new Detent Vite plugin from `@nelsonlaidev/ui/vite` to load styles for imported components and their dependencies. Individual CSS entry points are also available for manual imports.

`Table` now supports `containerProps` for customizing its scroll container.

`lucide-react` is now a peer dependency so applications can share a single installation with Detent. Install `lucide-react@^1.90.0` alongside Detent.
