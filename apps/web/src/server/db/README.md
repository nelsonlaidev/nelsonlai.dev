# Website database

The website uses a shared [Drizzle client](index.ts). Configure `DATABASE_URL` in the [web environment](../../../.env.schema) and verify the target before running migrations.

## Review a migration

1. Edit the [schema](schema/) and check [relations](relations.ts).
2. Run `pnpm db:generate` from the repository root and inspect the [SQL](../../../drizzle/) for data loss, defaults, and constraints.
3. Run `pnpm db:migrate` against an isolated development database. Check existing rows and a fresh database populated by the [seed script](../../../scripts/seed.ts).

Use `pnpm db:seed` and `pnpm db:reset` only with disposable development databases. See [local development](../../../../../docs/development.md) for connection settings.
