# Software and third-party notices

Copyright © 2026 Nelson Lai and the respective contributors.

The original software in this redesign is licensed under the [GNU Affero General Public License, version 3 only](LICENSE) (`AGPL-3.0-only`), without warranty as described in sections 15 and 16. This includes the frontend, backend, UI components, interaction and animation logic, and first-party web build tools. Package license fields describe software. See [artwork and content](ASSETS.md) for the separate materials.

Earlier releases retain the terms under which they were distributed.

## Adapted code

Keep the attribution comments in the files below together with the linked upstream notices. Nelson Lai modified the integrations.

| Source                                                                                                                                                                                                    | Local use                                                                                                    | Notice                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| Fumadocs ([heading](https://github.com/fuma-nama/fumadocs/tree/82c273917280f63da95687852135f89a08593e71) and [code](https://github.com/fuma-nama/fumadocs/tree/7b18075cc97ca876ab14b22f05349a09dc0e4025)) | [Heading](apps/web/src/components/mdx/heading.tsx) and [code blocks](packages/mdx/src/rehype/rehype-code.ts) | [MIT](LICENSES/Fumadocs.txt) |
| [Vocs](https://github.com/wevm/vocs/tree/75e0cfc874e7abe8648be139a8554e1fe87a18d1)                                                                                                                        | [Inline code](packages/mdx/src/rehype/rehype-inline-code.ts)                                                 | [MIT](LICENSES/Vocs.txt)     |
| [Shiki](https://github.com/shikijs/shiki/tree/481135b16287d7dabc2e155f427af63d3ff3536d)                                                                                                                   | [Inline highlighting](packages/mdx/src/rehype/rehype-inline-code.ts)                                         | [MIT](LICENSES/Shiki.txt)    |

## Fonts and icons

The following notices come from the package archives pinned in `pnpm-lock.yaml`. Keep the applicable notices with copies of the fonts and icons, including files bundled into the application. Recheck them when upgrading a package.

| Package                                                            | Version | Included notices                                                                                   |
| ------------------------------------------------------------------ | ------- | -------------------------------------------------------------------------------------------------- |
| `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` | 5.3.1   | [Geist](LICENSES/GeistVariable.txt) and [Geist Mono](LICENSES/GeistMonoVariable.txt) · SIL OFL 1.1 |
| `@fontsource-variable/noto-sans-tc`, `-sc` and `-jp`               | 5.3.2   | [Noto Sans](LICENSES/NotoSans.txt) · identical SIL OFL 1.1 notices                                 |
| `lucide-react`                                                     | 1.90.0  | [Lucide and Feather](LICENSES/Lucide.txt) · ISC and MIT                                            |
| `@icons-pack/react-simple-icons`                                   | 13.16.0 | [React Simple Icons](LICENSES/ReactSimpleIcons.txt) · MIT                                          |
| `material-icon-theme`                                              | 5.41.0  | [Material Icon Theme](LICENSES/MaterialIconTheme.txt) · MIT                                        |

Retain the [earlier Geist notice](LICENSES/Geist.txt) with the corresponding files. A package license does not grant permission to imply endorsement by a brand. Check individual marks and service content separately.

## Distribution notices

The web build generates `/third-party-licenses.txt` from the packages included in the browser bundle. Keep it alongside the [additional MIT notices](apps/web/public/third-party-notices.txt) for React Compiler Runtime and Varlock. Check both files when dependencies change. The generated inventory does not cover every separately loaded asset or server binary.

The source tree includes a lockfile. It does not ship the platform-specific binaries installed by the package manager. Before distributing a built server or container, review its exact dependencies, including sharp, [libvips](https://github.com/lovell/sharp-libvips/blob/main/LICENSE) and Takumi. Preserve applicable notices and provide any required source for the versions distributed.
