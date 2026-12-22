import { createId } from '@paralleldrive/cuid2'
import { sql } from 'drizzle-orm'
import { check, index, integer, pgTable, primaryKey, text } from 'drizzle-orm/pg-core'

import { users } from './auth'
import { createdAt, updatedAt } from './helpers'

export const guestbookVisitors = pgTable('guestbook_visitors', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  tokenHash: text('token_hash').notNull().unique(),
})

export const guestbookMessages = pgTable(
  'guestbook_messages',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    body: text('body').notNull(),
    visitorId: integer('visitor_id').references(() => guestbookVisitors.id),
    userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index('guestbook_messages_created_at_id_desc_idx').on(
      table.createdAt.desc().nullsFirst(),
      table.id.desc().nullsFirst(),
    ),
    check('guestbook_one_author', sql`num_nonnulls(${table.userId}, ${table.visitorId}) = 1`),
    index('guestbook_messages_visitor_id_idx').on(table.visitorId),
    index('guestbook_messages_user_id_idx').on(table.userId),
  ],
)

export const guestbookLikes = pgTable(
  'guestbook_likes',
  {
    messageId: text('message_id')
      .notNull()
      .references(() => guestbookMessages.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
  },
  (table) => [
    primaryKey({ columns: [table.messageId, table.userId] }),
    index('guestbook_likes_user_id_idx').on(table.userId),
  ],
)

export const guestbookReplies = pgTable(
  'guestbook_replies',
  {
    messageId: text('message_id')
      .primaryKey()
      .references(() => guestbookMessages.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    createdAt: createdAt(),
  },
  (table) => [index('guestbook_replies_user_id_idx').on(table.userId)],
)
