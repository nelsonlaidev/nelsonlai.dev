import type { Locale } from '@/paraglide/runtime'

import { getProjects } from './projects.functions'

export function projectIndexOptions(locale: Locale) {
  return {
    queryKey: ['project-index', locale],
    queryFn: async () => getProjects({ data: { locale } }),
    staleTime: Infinity,
  }
}
