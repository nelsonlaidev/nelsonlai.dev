import type { Locale } from '@/paraglide/runtime'

import { getPosts } from './posts.functions'

export function postIndexOptions(locale: Locale) {
  return {
    queryKey: ['post-index', locale],
    queryFn: async () => getPosts({ data: { locale } }),
    staleTime: 60_000,
  }
}
