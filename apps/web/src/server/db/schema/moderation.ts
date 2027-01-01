import { createId } from '@paralleldrive/cuid2'
import { sql } from 'drizzle-orm'
import { check, index, pgTable, text } from 'drizzle-orm/pg-core'

import { createdAt } from './helpers'

export const moderationLogs = pgTable(
  'moderation_logs',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    actorId: text('actor_id').notNull(),
    action: text('action', { enum: ['suspend', 'resume', 'remove', 'restore'] }).notNull(),
    targetId: text('target_id').notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    check('moderation_logs_action_check', sql`${table.action} in ('suspend', 'resume', 'remove', 'restore')`),
    index('moderation_logs_created_at_idx').on(table.createdAt),
    index('moderation_logs_target_id_idx').on(table.targetId),
  ],
)
