# AGENTS.md

## Project

`nelsonlai.dev` is a personal blog and portfolio built with TanStack Start,
React, and TypeScript. The monorepo uses pnpm workspaces and Turborepo.

- `apps/web` contains the website.
- `apps/status` contains the Uptime Kuma status site.
- `packages/devices` contains the shared NL series, rendered images, and projections.
- `apps/docs` contains Detent documentation and interactive component previews.
- `packages/` contains shared libraries and tooling, including Detent in `packages/ui`.

## Development

- Before adding functionality, inspect the current implementation and reuse or
  extend existing code where practical.
- Keep workspace-specific configuration in the workspace that uses it.
  Reserve root configuration for shared settings.
- Edit source definitions and regenerate derived files. For example, run
  `pnpm env:generate` after changing environment schemas.
- Use pnpm for dependencies and scripts. Follow [the development guide](docs/development.md)
  for setup and checks specific to your changes.
- Run `pnpm format:check`, `pnpm spellcheck`, and `pnpm lint` from the repository
  root. Run `pnpm build` before `pnpm typecheck` to generate application types.
- Run relevant tests.

## Design

- For visual changes, check the relevant route, Detent controls, and examples
  in `apps/docs`. Review both themes and responsive layouts.
- Use only approved rendered assets and matching interaction data. Keep source
  artwork outside this repository. See [ASSETS.md](ASSETS.md).
- For device artwork or projection changes, follow the
  [device update guide](packages/devices/README.md#updating-devices) and run
  `pnpm --filter @nelsonlaidev/scripts devices:check`.

## Code Style

- Follow the existing code style and nearby implementation patterns.
- Separate logical steps with a blank line when it helps readability. Keep
  closely related statements together.
- Explain why a lint rule is disabled in a separate comment immediately above
  the disable directive. Omit the inline `--` description.
- Use the `React.` namespace for React types (e.g., `React.ReactNode` and
  `React.CSSProperties`). Do not import types from `react`.
- Component functions must accept a named `props` parameter rather than
  destructuring props in the function signature. Destructure inside the function
  body when needed, following `apps/web/src/features/admin/admin-page-header.tsx`.
- When using a `render` prop, keep the element passed to it self-closing and
  place children on the component receiving the prop. For example:
  `<DialogTrigger render={<Button />}>Sign in</DialogTrigger>`.

## Database

- Follow [the database guide](apps/web/src/server/db/README.md) for PostgreSQL schema
  changes and Drizzle migrations.
- Generate migrations with `pnpm db:generate` and review the SQL for data loss,
  defaults, and constraints.
- Verify the target database before applying migrations or seeding data.
  Seed only disposable development databases.
