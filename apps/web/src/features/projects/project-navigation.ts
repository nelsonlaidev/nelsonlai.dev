import type { HistoryState } from '@tanstack/react-router'
import type { ProjectTransition } from './types'

export function projectSearch(search: Record<string, unknown>): {
  projectPreview?: string
  shared?: ProjectTransition
  searchAll?: boolean
} {
  const { projectPreview, searchAll, shared } = search
  const featuredSlot = shared === 1 || shared === 2 || shared === 3

  return {
    projectPreview: typeof projectPreview === 'string' ? projectPreview : undefined,
    searchAll: searchAll === true ? true : undefined,
    shared: featuredSlot || shared === 'advanced' ? shared : undefined,
  }
}

export function previewOptions(
  to: string,
  slug: string,
  options: { shared?: ProjectTransition; searchAll?: boolean } = {},
) {
  const { shared, searchAll } = options

  return {
    to,
    search: (previous: Record<string, unknown>) => ({
      ...previous,
      projectPreview: slug,
      shared: shared || undefined,
      searchAll: searchAll || undefined,
    }),
    mask: {
      to: '/projects/$slug' as const,
      params: { slug },
      state: (previous: HistoryState) => ({ ...previous, projectPreview: true }),
    },
    resetScroll: false,
    viewTransition: typeof shared === 'number' && {
      types: (): string[] | false => {
        if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return false

        return ['project', `slot-${shared}`]
      },
    },
    preload: false as const,
  }
}
