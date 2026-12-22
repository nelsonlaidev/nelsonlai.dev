import { drizzle } from 'drizzle-orm/node-postgres'

import { ENV } from './env'
import { relations } from './relations'

export function createDatabase() {
  return drizzle({
    connection: {
      connectionString: ENV.DATABASE_URL,
      max: 10,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30_000,
    },
    relations,
  })
}

export type Database = ReturnType<typeof createDatabase>
