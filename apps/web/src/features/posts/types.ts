import type { findPost, listPosts } from './posts.server'

export type PostSummary = ReturnType<typeof listPosts>[number]
export type PostDetail = NonNullable<ReturnType<typeof findPost>>
