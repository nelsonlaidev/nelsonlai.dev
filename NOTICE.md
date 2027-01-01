# Software and third-party notices

Copyright © 2026 Nelson Lai and the respective contributors.

The [MIT License](LICENSE) covers the first-party software in this repository. This includes the frontend, backend, UI components, interaction and animation logic, and first-party web build tools. Package license fields describe software. See [artwork and content](ASSETS.md) for the separate materials.

Earlier releases retain the terms under which they were distributed.

## Adapted code

Keep the attribution comments in the files below together with the linked upstream notices. Nelson Lai modified the integrations.

| Source                                                                                                                                                                                                    | Local use                                                                                                        | Notice                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Fumadocs ([heading](https://github.com/fuma-nama/fumadocs/tree/82c273917280f63da95687852135f89a08593e71) and [code](https://github.com/fuma-nama/fumadocs/tree/7b18075cc97ca876ab14b22f05349a09dc0e4025)) | [Heading](apps/web/src/components/mdx/heading.tsx) and [code blocks](apps/web/src/lib/mdx/rehype/rehype-code.ts) | [MIT](LICENSES/Fumadocs.txt) |
| [Fumadocs page actions](https://github.com/fuma-nama/fumadocs/blob/fumadocs@17.0.7/packages/ui/src/layouts/shared/page-actions.tsx)                                                                       | [Documentation page actions](apps/docs/src/features/pages/page-actions.tsx)                                      | [MIT](LICENSES/Fumadocs.txt) |
| [Vocs](https://github.com/wevm/vocs/tree/75e0cfc874e7abe8648be139a8554e1fe87a18d1)                                                                                                                        | [Inline code](apps/web/src/lib/mdx/rehype/rehype-inline-code.ts)                                                 | [MIT](LICENSES/Vocs.txt)     |
| [Shiki](https://github.com/shikijs/shiki/tree/481135b16287d7dabc2e155f427af63d3ff3536d)                                                                                                                   | [Inline highlighting](apps/web/src/lib/mdx/rehype/rehype-inline-code.ts)                                         | [MIT](LICENSES/Shiki.txt)    |

## Dependencies and distribution

Third-party packages, including fonts and icons, are installed from `pnpm-lock.yaml` rather than vendored in the source tree. Package licenses do not grant permission to imply endorsement by any brand; check individual marks and service content separately.

`@codesandbox/sandpack-react` pulls in `@codesandbox/nodebox` under the CodeSandbox Sustainable Use License 1.0, which limits distribution to non-commercial use. Review or remove Sandpack before reusing this repository commercially.

The web build automatically generates `/third-party-licenses.txt` from the packages included in the browser bundle, and `/terms` links to it. Keep it with deployments. The generated inventory does not cover every separately loaded asset or server binary.

The source tree includes a lockfile. It does not ship the platform-specific binaries installed by the package manager. Before distributing a built server or container, review its exact dependencies, including sharp, [libvips](https://github.com/lovell/sharp-libvips/blob/main/LICENSE) and Takumi. Preserve applicable notices and provide any required source for the versions distributed.
