import { defineRelations } from 'drizzle-orm'

import * as schema from './schema'

export const relations = defineRelations(schema, (r) => ({
  users: {
    sessions: r.many.sessions(),
    accounts: r.many.accounts(),
    guestbookMessages: r.many.guestbookMessages(),
    guestbookLikes: r.many.guestbookLikes(),
    guestbookReplies: r.many.guestbookReplies(),
    moderationLogs: r.many.moderationLogs(),
    comments: r.many.comments(),
    commentVotes: r.many.commentVotes(),
    commentNotificationPreference: r.one.commentNotificationPreferences({
      from: r.users.id,
      to: r.commentNotificationPreferences.userId,
    }),
    commentReplyUnsubscribes: r.many.commentReplyUnsubscribes(),
  },
  sessions: {
    user: r.one.users({ from: r.sessions.userId, to: r.users.id, optional: false }),
  },
  accounts: {
    user: r.one.users({ from: r.accounts.userId, to: r.users.id, optional: false }),
  },
  moderationLogs: {
    // Keep historical records when the actor or the polymorphic target is deleted.
    actor: r.one.users({ from: r.moderationLogs.actorId, to: r.users.id }),
  },
  guestbookVisitors: {
    messages: r.many.guestbookMessages(),
  },
  guestbookLikes: {
    message: r.one.guestbookMessages({ from: r.guestbookLikes.messageId, to: r.guestbookMessages.id, optional: false }),
    user: r.one.users({ from: r.guestbookLikes.userId, to: r.users.id, optional: false }),
  },
  guestbookReplies: {
    message: r.one.guestbookMessages({
      from: r.guestbookReplies.messageId,
      to: r.guestbookMessages.id,
      optional: false,
    }),
    user: r.one.users({ from: r.guestbookReplies.userId, to: r.users.id, optional: false }),
  },
  guestbookMessages: {
    visitor: r.one.guestbookVisitors({ from: r.guestbookMessages.visitorId, to: r.guestbookVisitors.id }),
    likes: r.many.guestbookLikes(),
    reply: r.one.guestbookReplies({ from: r.guestbookMessages.id, to: r.guestbookReplies.messageId }),
    user: r.one.users({ from: r.guestbookMessages.userId, to: r.users.id }),
  },
  posts: {
    comments: r.many.comments(),
    postLikes: r.many.postLikes(),
  },
  postLikes: {
    post: r.one.posts({ from: r.postLikes.postSlug, to: r.posts.slug, optional: false }),
  },
  comments: {
    post: r.one.posts({ from: r.comments.postSlug, to: r.posts.slug, optional: false }),
    user: r.one.users({ from: r.comments.userId, to: r.users.id }),
    parent: r.one.comments({ from: r.comments.parentId, to: r.comments.id, alias: 'commentReplies' }),
    replies: r.many.comments({ alias: 'commentReplies' }),
    votes: r.many.commentVotes(),
    replyUnsubscribes: r.many.commentReplyUnsubscribes(),
  },
  commentVotes: {
    user: r.one.users({ from: r.commentVotes.userId, to: r.users.id, optional: false }),
    comment: r.one.comments({ from: r.commentVotes.commentId, to: r.comments.id, optional: false }),
  },
  commentNotificationPreferences: {
    user: r.one.users({ from: r.commentNotificationPreferences.userId, to: r.users.id, optional: false }),
  },
  commentReplyUnsubscribes: {
    user: r.one.users({ from: r.commentReplyUnsubscribes.userId, to: r.users.id, optional: false }),
    comment: r.one.comments({ from: r.commentReplyUnsubscribes.commentId, to: r.comments.id, optional: false }),
  },
}))
