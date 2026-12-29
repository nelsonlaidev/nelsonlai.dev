import type { Database } from '@nelsonlaidev/db'
import type { Context } from '../context'

import { posts } from '@nelsonlaidev/db/schema/posts'
import { ORPCError } from '@orpc/server'
import { sum } from 'drizzle-orm'

export function requirePublishedPost(context: Context, slug: string, locale?: string) {
  const post = context.getPosts().find((item) => item.slug === slug && (!locale || item.locale === locale))
  if (!post) throw new ORPCError('NOT_FOUND')

  return post
}

export async function getPostTotals(db: Database) {
  const [totals] = await db.select({ likes: sum(posts.likes), views: sum(posts.views) }).from(posts)

  return {
    likes: Number(totals?.likes ?? 0),
    views: Number(totals?.views ?? 0),
  }
}

export async function ensurePostRow(tx: Pick<Database, 'insert'>, slug: string) {
  await tx.insert(posts).values({ slug }).onConflictDoNothing({ target: posts.slug })
}
