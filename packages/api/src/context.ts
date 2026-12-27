import type { createAuth, Session } from '@nelsonlaidev/auth'
import type { Database } from '@nelsonlaidev/db'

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
