# @detent/db

This package manages the site's PostgreSQL schema, migrations, and seed data and provides its Drizzle database client.

Call `createDatabase()` with `DATABASE_URL` configured for the intended PostgreSQL instance. Generate migrations with `pnpm --filter @detent/db db:generate`. Review the SQL and confirm the target database before running `pnpm --filter @detent/db db:migrate`. Use `db:seed` only against a disposable development database.

## Verify

Check the variables selected by [.env.schema](.env.schema) with `pnpm --filter @detent/db env:check`. Run `pnpm --filter @detent/db typecheck` after changing the public API.

## Review a migration

1. Edit the [schema](src/schema/) and check [relations](src/relations.ts).
2. Generate a migration and inspect the [SQL](src/migrations/) for data loss, defaults and constraints.
3. Apply it to an isolated development database. Check existing rows as well as a fresh database populated by the [seed script](src/seed.ts).

See [local development](../../docs/development.md) for the connection settings.
