---
packages:
  npm:@nelsonlaidev/ui: minor
---

### Add automatic component style detection

Use the new Detent Vite plugin from `@nelsonlaidev/ui/vite` to load styles for imported components and their dependencies. Individual CSS entry points are also available for manual imports.

`Table` now supports `containerProps` for customizing its scroll container.

`lucide-react` is now a peer dependency so applications can share a single installation with Detent. Install `lucide-react@^1.90.0` alongside Detent.
