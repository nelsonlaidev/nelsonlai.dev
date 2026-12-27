import type { Outputs } from '@nelsonlaidev/api/routers'
import type { Post } from 'content-collections'
import type { Locale } from '@/paraglide/runtime'

export type PostSummary = Pick<
  Post,
  | 'slug'
  | 'title'
  | 'description'
  | 'publishedAt'
  | 'updatedAt'
  | 'topic'
  | 'cartridge'
  | 'lead'
  | 'summary'
  | 'keywords'
  | 'ogVersion'
> & {
  shortLabel?: string
  minutes: number
  englishTitle: string
  translatedTitles?: string[]
}
export type PostDetail = PostSummary & Pick<Post, 'code' | 'toc'> & { locale: Locale }

export type PostStats = Outputs['posts']['stats'][number]
