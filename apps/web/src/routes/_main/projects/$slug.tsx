import { cn } from '@nelsonlaidev/ui/cn'
import { createFileRoute, Link, notFound, useHydrated } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import { pageWidth } from '@/features/pages/info-layout'
import { ProjectHeader } from '@/features/projects/project-header'
import { projectIndexOptions } from '@/features/projects/project-index'
import { getProject, getProjects } from '@/features/projects/projects.functions'
import { createJsonLdProject } from '@/lib/json-ld'
import { createSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/projects/$slug')({
  loader: async ({ params, context }) => {
    const locale = getLocale()
    const [project, summaries] = await Promise.all([
      getProject({ data: { slug: params.slug, locale } }),
      import.meta.env.SSR ? getProjects({ data: { locale } }) : context.queryClient.query(projectIndexOptions(locale)),
    ])

    if (!project) throw notFound()

    const index = summaries.findIndex((item) => item.slug === project.slug)
    const previous = summaries[index - 1]
    const next = index === -1 ? undefined : summaries[index + 1]

    return { project, locale, previous, next }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { project, locale } = loaderData
    const pathname = `/projects/${project.slug}` as const

    return createSeoHead({
      alternateLocales: project.alternateLocales,
      ogVersion: project.ogVersion,
      title: project.title,
      description: project.description,
      pathname,
      locale,
      jsonLd: createJsonLdProject({
        ogVersion: project.ogVersion,
        name: project.title,
        description: project.description,
        pathname,
        codeRepository: project.github,
        schemaType: project.schemaType,
        license: project.license,
        programmingLanguages: project.programmingLanguages,
        dateCreated: project.dateCreated,
        locale,
      }),
    })
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { project, previous, next } = Route.useLoaderData()
  const hydrated = useHydrated()
  const initialPageRef = useRef(!hydrated)

  useEffect(() => {
    if (!initialPageRef.current) return

    const [navigation] = performance.getEntriesByType('navigation')
    if (!(navigation instanceof PerformanceNavigationTiming) || navigation.type !== 'reload') return

    // A reload opens the full project. Wait for the router's scroll restoration to finish first.
    const frame = requestAnimationFrame(() => {
      globalThis.scrollTo({ top: 0, behavior: 'instant' })
    })

    return () => {
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className={cn(pageWidth, 'pt-[2.6rem] pb-24 max-[761px]:pt-(--page-inset) max-[761px]:pb-16')}>
      <div className='mb-10 flex items-center gap-[.9rem] text-[.97rem] text-muted-foreground max-[761px]:mb-6'>
        <Link
          to='/projects'
          className='text-foreground decoration-orange underline-offset-5 hover:underline max-[801px]:my-[min(0px,calc(.5lh-1.375rem))] max-[801px]:inline-flex max-[801px]:min-h-11 max-[801px]:items-center'
        >
          {m.nav_projects()}
        </Link>
        <span>/</span>
        {project.title}
      </div>
      <ProjectHeader key={project.slug} project={project} previous={previous} next={next} shared={false} />
    </div>
  )
}
