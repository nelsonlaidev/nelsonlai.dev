import type { Database } from '@/server/db'

import { ORPCError } from '@orpc/server'
import { sum } from 'drizzle-orm'

import { publishedPosts } from '@/features/posts/posts.server'
import { db } from '@/server/db'
import { posts } from '@/server/db/schema/posts'

export function requirePublishedPost(slug: string, locale?: string) {
  const post = publishedPosts().find((item) => item.slug === slug && (!locale || item.locale === locale))
  if (!post) throw new ORPCError('NOT_FOUND')

  return post
}

export async function getPostTotals() {
  const [totals] = await db.select({ likes: sum(posts.likes), views: sum(posts.views) }).from(posts)

  return {
    likes: Number(totals?.likes ?? 0),
    views: Number(totals?.views ?? 0),
  }
}

export async function ensurePostRow(tx: Pick<Database, 'insert'>, slug: string) {
  await tx.insert(posts).values({ slug }).onConflictDoNothing({ target: posts.slug })
}
