import type { createAuth, Session } from '@nelsonlaidev/auth'
import type { Database } from '@nelsonlaidev/db'
import type { locales } from './locales'

export type Context = {
  auth: ReturnType<typeof createAuth>
  session: Session | null
  db: Database
  headers: Headers
  guestbookTokenHash?: string
  localClient?: string
  getLocalizedUrl: (pathname: `/${string}`, locale: (typeof locales)[number]) => string
  // Published editions, newest first, with ties ordered by slug.
  getPosts: () => ReadonlyArray<{
    slug: string
    locale: string
    title: string
  }>
}
