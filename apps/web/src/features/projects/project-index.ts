import type { Locale } from '@/paraglide/runtime'

import { getProjects } from './projects.functions'

export function projectIndexOptions(locale: Locale) {
  return {
    queryKey: ['command', 'projects', locale],
    queryFn: async () => getProjects({ data: { locale } }),
    staleTime: Infinity,
  }
}
