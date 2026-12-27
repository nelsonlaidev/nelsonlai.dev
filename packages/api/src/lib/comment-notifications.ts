import type { Session } from '@nelsonlaidev/auth'
import type { Database } from '@nelsonlaidev/db'
import type { Context } from '../context'

import { users } from '@nelsonlaidev/db/schema/auth'
import { commentNotificationPreferences, commentReplyUnsubscribes, comments } from '@nelsonlaidev/db/schema/comments'
import {
  CommentEmailTemplate,
  notificationDate,
  notificationLocale,
  notificationSubject,
  ReplyEmailTemplate,
  sendEmail,
} from '@nelsonlaidev/email'
import { and, eq } from 'drizzle-orm'
import { jwtVerify, SignJWT } from 'jose'
import { createElement } from 'react'
import * as z from 'zod'

import { ENV } from '../env'
import { baseLocale } from '../locales'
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

async function findReplyRecipient(db: Database, parentId: string, replierId: string) {
  const [recipient] = await db
    .select({
      userId: users.id,
      email: users.email,
      parentCommentBody: comments.body,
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
    .where(and(eq(comments.id, parentId), eq(comments.isDeleted, false)))

  if (!recipient?.userId || !recipient.email || recipient.userId === replierId) return null
  if (recipient.commentRepliesEnabled === false || recipient.unsubscribedCommentId) return null

  return recipient
}

export async function notifyComment(
  comment: typeof comments.$inferSelect,
  user: Session['user'],
  post: ReturnType<Context['getPosts']>[number],
  db: Database,
) {
  if (process.env.NODE_ENV !== 'production') return

  try {
    const { locale, title } = post
    const localePrefix = locale === baseLocale ? '' : `/${encodeURIComponent(locale)}`
    const postUrl = new URL(`${localePrefix}/blog/${encodeURIComponent(comment.postSlug)}`, ENV.SITE_URL)
    const commentUrl = new URL(postUrl)
    commentUrl.searchParams.set('comment', comment.parentId ?? comment.id)

    const avatarUrl = new URL(`/api/avatar/${encodeURIComponent(user.id)}.webp`, ENV.SITE_URL)
    avatarUrl.searchParams.set('size', '84')
    avatarUrl.searchParams.set('v', getAvatarVersion(user))

    const notification = () => {
      const language = notificationLocale(null, locale)

      return {
        postTitle: title,
        postUrl: postUrl.href,
        siteUrl: ENV.SITE_URL,
        avatarUrl: avatarUrl.href,
        date: notificationDate(comment.createdAt, language),
        articleLocale: locale,
        recipientLocale: language,
      }
    }

    if (!comment.parentId) {
      const authorEmail = ENV.AUTHOR_EMAIL
      if (!authorEmail || user.role === 'admin' || user.email === authorEmail) return

      const sharedTemplateProps = notification()

      await sendEmail({
        to: authorEmail,
        subject: notificationSubject('comment', sharedTemplateProps.recipientLocale, user.name, title),
        react: createElement(CommentEmailTemplate, {
          ...sharedTemplateProps,
          comment: comment.body,
          commenterName: user.name,
          commentUrl: commentUrl.href,
        }),
      })
      return
    }

    const targetId = comment.replyToId ?? comment.parentId
    const recipient = await findReplyRecipient(db, targetId, user.id)
    if (!recipient) return

    commentUrl.searchParams.set('reply', comment.id)
    const token = await createReplyUnsubscribeToken(recipient.userId, targetId)
    const unsubscribeUrl = new URL('/unsubscribe', ENV.SITE_URL)
    unsubscribeUrl.searchParams.set('token', token)

    const sharedTemplateProps = notification()

    await sendEmail({
      to: recipient.email,
      subject: notificationSubject('reply', sharedTemplateProps.recipientLocale, user.name, title),
      react: createElement(ReplyEmailTemplate, {
        ...sharedTemplateProps,
        comment: recipient.parentCommentBody,
        reply: comment.body,
        replierName: user.name,
        replyUrl: commentUrl.href,
        unsubscribeUrl: unsubscribeUrl.href,
      }),
    })
  } catch (error) {
    console.warn('[Comments] Notification could not be delivered', error)
  }
}
