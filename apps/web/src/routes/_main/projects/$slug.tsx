import { css, cx } from '@detent/ui/css'
import { createFileRoute, Link, notFound, useHydrated } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import { pageWidth } from '@/features/projects/catalog'
import { ProjectHeader } from '@/features/projects/project-header'
import { projectIndexOptions } from '@/features/projects/project-index'
import { getProject } from '@/features/projects/projects.functions'
import { createJsonLdProject } from '@/lib/json-ld'
import { createSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/projects/$slug')({
  loader: async ({ params, context }) => {
    const locale = getLocale()
    const [project, summaries] = await Promise.all([
      getProject({ data: { slug: params.slug, locale } }),
      context.queryClient.query(projectIndexOptions(locale)),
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
    <div
      className={cx(
        pageWidth,
        css({
          paddingBottom: '24',
          paddingTop: '[2.6rem]',
          '@media (width < 761px)': { paddingBottom: '16', paddingTop: 'var(--page-inset)' },
        }),
      )}
    >
      <div
        className={css({
          display: 'flex',
          gap: '[.9rem]',
          alignItems: 'center',
          marginBottom: '10',
          color: 'muted-foreground',
          fontSize: '[.97rem]',
          '@media (width < 761px)': { marginBottom: '6' },
        })}
      >
        <Link
          to='/projects'
          className={css({
            color: 'foreground',
            textDecorationColor: 'var(--orange)',
            textUnderlineOffset: '5px',
            _hover: { textDecorationLine: 'underline' },
            _mobile: {
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: '11',
              marginBlock: '[min(0px, calc(.5lh - 1.375rem))]',
            },
          })}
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
