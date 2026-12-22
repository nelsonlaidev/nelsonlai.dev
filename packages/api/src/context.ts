import type { createAuth, Session } from '@detent/auth'
import type { Database } from '@detent/db'

export type Context = {
  auth: ReturnType<typeof createAuth>
  session: Session | null
  db: Database
  headers: Headers
  guestbookTokenHash?: string
  getPosts: () => ReadonlyArray<{
    slug: string
    locale: string
    title: string
  }>
}
