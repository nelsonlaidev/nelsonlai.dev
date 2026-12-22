import type { Database } from '@detent/db'

import { posts } from '@detent/db/schema/posts'

export async function ensurePostRow(tx: Pick<Database, 'insert'>, slug: string) {
  await tx.insert(posts).values({ slug }).onConflictDoNothing({ target: posts.slug })
}
