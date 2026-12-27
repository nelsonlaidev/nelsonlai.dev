import type { Database } from '@nelsonlaidev/db'

import { posts } from '@nelsonlaidev/db/schema/posts'

export async function ensurePostRow(tx: Pick<Database, 'insert'>, slug: string) {
  await tx.insert(posts).values({ slug }).onConflictDoNothing({ target: posts.slug })
}
