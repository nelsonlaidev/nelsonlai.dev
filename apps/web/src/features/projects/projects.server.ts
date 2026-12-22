import type { Project } from 'content-collections'
import type { Locale } from '@/paraglide/runtime'
import type { ProjectSummary } from './types'

import { allProjects } from 'content-collections'

function summarizeProject(project: Project): ProjectSummary {
  return {
    slug: project.slug,
    title: project.title,
    description: project.description,
    github: project.github,
    homepage: project.homepage,
    programmingLanguages: project.programmingLanguages,
    featured: project.featured,
    techstack: project.techstack,
    schemaType: project.schemaType,
    dateCreated: project.dateCreated,
    summary: project.summary,
    note: project.note,
    card: project.card,
    tags: project.tags,
    icon: project.icon,
    model: project.model,
    ogVersion: project.ogVersion,
  }
}

export function findProject(slug: string, locale: Locale) {
  const project = allProjects.find((project) => project.slug === slug && project.locale === locale)
  if (!project) return null

  return {
    ...summarizeProject(project),
    locale,
    alternateLocales: allProjects.filter((item) => item.slug === slug).map((item) => item.locale),
    category: project.category,
    license: project.license,
  }
}

export function listProjects(locale: Locale, limit: number | null = null, featuredOnly = false): ProjectSummary[] {
  return allProjects
    .filter((project) => project.locale === locale && (!featuredOnly || project.featured !== undefined))
    .toSorted(
      (a, b) =>
        (a.featured ?? Number.POSITIVE_INFINITY) - (b.featured ?? Number.POSITIVE_INFINITY) ||
        b.dateCreated.localeCompare(a.dateCreated) ||
        a.slug.localeCompare(b.slug),
    )
    .slice(0, limit ?? undefined)
    .map((project) => summarizeProject(project))
}
