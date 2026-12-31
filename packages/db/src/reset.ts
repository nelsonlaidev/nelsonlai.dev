import 'varlock/auto-load'

import { globSync } from 'node:fs'

import { consola } from 'consola'
import { sql } from 'drizzle-orm'
import { execa } from 'execa'

import { ENV } from './env'
import { createDatabase } from './index'
import { validateLocalDatabaseUrl } from './validate-local-database-url'

async function main() {
  if (!process.stdin.isTTY) {
    throw new Error('Database reset requires an interactive terminal.')
  }

  const { name, label } = validateLocalDatabaseUrl(ENV.DATABASE_URL)
  const directory = new URL('../', import.meta.url)
  if (
    globSync('src/migrations/*/migration.sql', { cwd: directory }).length === 0 ||
    globSync('../../apps/web/content/blog/*/*.mdx', { cwd: directory }).length === 0
  ) {
    throw new Error('Missing migrations or seed content. Reset canceled.')
  }
  const confirmed = await consola.prompt(`Reset ${label}? All data will be deleted. Type ${name} to confirm.`, {
    type: 'text',
    cancel: 'null',
  })
  if (confirmed !== name) {
    consola.info('Aborting...')
    return
  }

  const db = createDatabase()

  try {
    consola.info('Resetting database schemas...')
    await db.transaction(async (tx) => {
      await tx.execute(sql`
        DROP SCHEMA IF EXISTS public CASCADE;
        DROP SCHEMA IF EXISTS drizzle CASCADE;
        CREATE SCHEMA public;
        GRANT ALL ON SCHEMA public TO CURRENT_USER;
        GRANT USAGE ON SCHEMA public TO public;
      `)
    })

    consola.info('Migrating database...')
    await execa('pnpm', ['db:migrate'], { cwd: directory, stdio: 'inherit' })

    consola.info('Seeding database...')
    await execa('pnpm', ['db:seed'], { cwd: directory, stdio: 'inherit' })

    consola.success('Database reset successfully!')
  } finally {
    await db.$client.end()
  }
}

await main().catch((error: unknown) => {
  consola.error('Error resetting database:', error)

  if (error instanceof AggregateError) {
    for (const cause of error.errors) consola.error(cause)
  }

  process.exitCode = 1
})
