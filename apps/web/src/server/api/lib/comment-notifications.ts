import type { Session } from '@/server/auth'

import { and, eq } from 'drizzle-orm'
import { jwtVerify, SignJWT } from 'jose'
import { createElement } from 'react'
import * as z from 'zod'

import { ENV } from '@/env'
import { publishedPosts } from '@/features/posts/posts.server'
import { getCommentLinkParams } from '@/lib/get-comment-link-params'
import { getLocalizedUrl } from '@/lib/url'
import { db } from '@/server/db'
import { users } from '@/server/db/schema/auth'
import { commentNotificationPreferences, commentReplyUnsubscribes, comments } from '@/server/db/schema/comments'
import {
  CommentEmailTemplate,
  notificationDate,
  notificationLocale,
  notificationSubject,
  ReplyEmailTemplate,
  sendEmail,
} from '@/server/email'

import { getAvatarVersion } from './avatar'

const REPLY_UNSUBSCRIBE_AUDIENCE = 'comment-reply-unsubscribe'

const ReplyUnsubscribePayloadSchema = z.object({
  type: z.literal('comment_reply'),
  userId: z.string().min(1),
  commentId: z.string().min(1),
})

export async function createReplyUnsubscribeToken(userId: string, commentId: string) {
  return new SignJWT({ type: 'comment_reply', userId, commentId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(ENV.SITE_URL)
    .setAudience(REPLY_UNSUBSCRIBE_AUDIENCE)
    .setExpirationTime('30d')
    .sign(new TextEncoder().encode(ENV.JWT_SECRET))
}

export async function verifyReplyUnsubscribeToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(ENV.JWT_SECRET), {
      algorithms: ['HS256'],
      issuer: ENV.SITE_URL,
      audience: REPLY_UNSUBSCRIBE_AUDIENCE,
    })

    const result = ReplyUnsubscribePayloadSchema.safeParse(payload)
    return result.success ? result.data : null
  } catch {
    return null
  }
}

async function findReplyRecipient(commentId: string, replierId: string) {
  const [recipient] = await db
    .select({
      userId: users.id,
      email: users.email,
      commentId: comments.id,
      parentCommentBody: comments.body,
      notificationLocale: comments.notificationLocale,
      commentRepliesEnabled: commentNotificationPreferences.commentRepliesEnabled,
      unsubscribedCommentId: commentReplyUnsubscribes.commentId,
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.userId))
    .leftJoin(commentNotificationPreferences, eq(commentNotificationPreferences.userId, users.id))
    .leftJoin(
      commentReplyUnsubscribes,
      and(eq(commentReplyUnsubscribes.userId, users.id), eq(commentReplyUnsubscribes.commentId, comments.id)),
    )
    .where(and(eq(comments.id, commentId), eq(comments.isDeleted, false)))

  if (!recipient?.userId || !recipient.email || recipient.userId === replierId) return null
  if (recipient.commentRepliesEnabled === false || recipient.unsubscribedCommentId) return null

  return recipient
}

export async function notifyComment(
  user: Session['user'],
  comment: typeof comments.$inferSelect,
  post: ReturnType<typeof publishedPosts>[number],
) {
  if (process.env.NODE_ENV !== 'production') return

  try {
    const targetId = comment.replyToId ?? comment.parentId
    const recipient = targetId ? await findReplyRecipient(targetId, user.id) : null
    if (targetId && !recipient) return

    const to = recipient?.email ?? ENV.AUTHOR_EMAIL
    if (!to || (!recipient && (user.role === 'admin' || user.email === to))) return

    // A reader can use one interface language while reading a fallback edition.
    const language = notificationLocale(recipient?.notificationLocale, post.locale)
    const edition =
      language === post.locale
        ? post
        : (publishedPosts().find((item) => item.slug === post.slug && item.locale === language) ?? post)
    const articleLocale = notificationLocale(edition.locale)
    const postUrl = getLocalizedUrl(`/blog/${encodeURIComponent(post.slug)}`, articleLocale)
    const commentUrl = new URL(postUrl)
    commentUrl.search = new URLSearchParams(getCommentLinkParams(comment)).toString()

    const avatarUrl = new URL(`/api/avatar/${encodeURIComponent(user.id)}.webp`, ENV.SITE_URL)
    avatarUrl.searchParams.set('size', '84')
    avatarUrl.searchParams.set('v', getAvatarVersion(user))

    const common = {
      postTitle: edition.title,
      postUrl,
      siteUrl: getLocalizedUrl('/', language),
      avatarUrl: avatarUrl.href,
      date: notificationDate(comment.createdAt, language),
      articleLocale,
      recipientLocale: language,
    }

    if (!recipient) {
      await sendEmail({
        to,
        subject: notificationSubject('comment', language, user.name, edition.title),
        react: createElement(CommentEmailTemplate, {
          ...common,
          comment: comment.body,
          commenterName: user.name,
          commentUrl: commentUrl.href,
        }),
      })
      return
    }

    const token = await createReplyUnsubscribeToken(recipient.userId, recipient.commentId)
    const unsubscribeUrl = new URL(getLocalizedUrl('/unsubscribe', language))
    unsubscribeUrl.searchParams.set('token', token)

    await sendEmail({
      to,
      subject: notificationSubject('reply', language, user.name, edition.title),
      react: createElement(ReplyEmailTemplate, {
        ...common,
        comment: recipient.parentCommentBody,
        reply: comment.body,
        replierName: user.name,
        replyUrl: commentUrl.href,
        settingsUrl: getLocalizedUrl('/account/settings', language),
        unsubscribeUrl: unsubscribeUrl.href,
      }),
    })
  } catch {
    // The comment is already committed. Provider errors can contain private recipient details.
    console.warn('[Comments] Notification could not be delivered')
  }
}
