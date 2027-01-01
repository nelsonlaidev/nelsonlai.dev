import { createId } from '@paralleldrive/cuid2'
import { boolean, foreignKey, index, pgTable, primaryKey, text } from 'drizzle-orm/pg-core'

import { users } from './auth'
import { createdAt, updatedAt } from './helpers'
import { posts } from './posts'

export const comments = pgTable(
  'comments',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => createId()),
    body: text('body').notNull(),
    postSlug: text('post_slug')
      .notNull()
      .references(() => posts.slug, { onDelete: 'cascade' }),
    userId: text('user_id').references(() => users.id, { onDelete: 'set null' }),
    parentId: text('parent_id'),
    replyToId: text('reply_to_id'),
    notificationLocale: text('notification_locale'),
    isDeleted: boolean('is_deleted').notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    foreignKey({ columns: [table.parentId], foreignColumns: [table.id] }).onDelete('restrict'),
    index('comments_post_slug_created_at_id_idx').on(table.postSlug, table.createdAt, table.id),
    index('comments_parent_id_created_at_id_idx').on(table.parentId, table.createdAt, table.id),
    foreignKey({ columns: [table.replyToId], foreignColumns: [table.id] }).onDelete('set null'),
    index('comments_reply_to_id_idx').on(table.replyToId),
    index('comments_user_id_idx').on(table.userId),
  ],
)

export const commentVotes = pgTable(
  'comment_votes',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    commentId: text('comment_id')
      .notNull()
      .references(() => comments.id, { onDelete: 'cascade' }),
    isLike: boolean('is_like').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.commentId] }),
    index('comment_votes_comment_id_is_like_idx').on(table.commentId, table.isLike),
  ],
)

export const commentNotificationPreferences = pgTable('comment_notification_preferences', {
  userId: text('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  commentRepliesEnabled: boolean('comment_replies_enabled').notNull().default(true),
})

export const commentReplyUnsubscribes = pgTable(
  'comment_reply_unsubscribes',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    commentId: text('comment_id')
      .notNull()
      .references(() => comments.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.userId, table.commentId] })],
)
