import { ExternalLink } from '@detent/ui/components/external-link'
import { ResponsiveSelect } from '@detent/ui/components/select'
import { SiGithub } from '@icons-pack/react-simple-icons'
import { createFileRoute, notFound, useHydrated } from '@tanstack/react-router'
import { cn } from 'cn'
import { ListFilterIcon, SearchIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import * as z from 'zod'

import { actionStyle } from '@/components/action-styles'
import { catalogIcon, catalogSearch, catalogSort, infoPage, infoTitle } from '@/features/pages/info-layout'
import { getPage } from '@/features/pages/pages.functions'
import { useCatalogSearch } from '@/features/pages/use-catalog-search'
import { displayCase, projectCaption } from '@/features/projects/catalog'
import { ProjectCard } from '@/features/projects/project-card'
import { ProjectPreview } from '@/features/projects/project-header'
import { projectIndexOptions } from '@/features/projects/project-index'
import { createJsonLdCollectionPage } from '@/lib/json-ld'
import { normalizeSearch, searchScore } from '@/lib/search'
import { createSeoHead } from '@/lib/seo'
import { SITE } from '@/lib/site'
import { getLocalizedUrl } from '@/lib/url'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

export const Route = createFileRoute('/_main/projects/')({
  loader: async ({ context }) => {
    const locale = getLocale()
    const [page, projects] = await Promise.all([
      getPage({ data: { slug: 'projects', locale } }),
      context.queryClient.query(projectIndexOptions(locale)),
    ])

    if (!page) throw notFound()

    return { page, projects, locale }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { page, projects, locale } = loaderData
    const pathname = '/projects'

    return createSeoHead({
      title: page.title,
      description: page.description,
      pathname,
      locale,
      jsonLd: createJsonLdCollectionPage({
        title: page.title,
        description: page.description,
        pathname,
        locale,
        items: projects.map((project) => ({
          item: {
            '@type': project.schemaType,
            name: project.title,
            description: project.description,
            url: getLocalizedUrl(`/projects/${project.slug}`, locale),
            dateCreated: project.dateCreated,
          },
        })),
      }),
    })
  },
  component: RouteComponent,
})

const filters = z.object({
  query: z.string(),
  sort: z.enum(['newest', 'oldest', 'name']),
})

function RouteComponent() {
  const { projects } = Route.useLoaderData()
  const { projectPreview: preview, shared, searchAll } = Route.useSearch()

  const hydrated = useHydrated()
  const { initial, inputRef, query, searching, setQuery } = useCatalogSearch(
    'nl.projects.locale',
    filters,
    (value): z.infer<typeof filters> => ({ query: value, sort }),
  )
  const [order, setOrder] = useState(initial?.sort ?? 'newest')
  const sort = hydrated ? order : 'newest'

  const options = {
    newest: m.studio_newest(),
    oldest: m.studio_oldest(),
    name: m.common_by_name(),
  }
  const featured = projects.filter((project) => project.featured !== undefined)
  const aliases = useMemo(() => new Map(projects.map((item) => [item.slug, projectCaption(item).aliases])), [projects])
  const term = normalizeSearch(query)
  const rows = projects.filter((item) => {
    if (!searching) return item.featured === undefined
    return searchScore({ title: item.title, aliases: aliases.get(item.slug) ?? '' }, term) > 0
  })

  rows.sort((a, b) => {
    if (sort === 'name') return a.title.localeCompare(b.title, getLocale())

    return a.dateCreated.localeCompare(b.dateCreated) * (sort === 'oldest' ? 1 : -1)
  })

  return (
    <div className={cn(infoPage, 'pb-24 max-[761px]:pb-16')}>
      <div className='mb-(--page-gap) flex items-end justify-between gap-4 max-[761px]:grid max-[761px]:grid-cols-[minmax(0,1fr)_auto] max-[761px]:items-center max-[761px]:gap-x-2 max-[761px]:gap-y-[.85rem]'>
        <div className='max-[761px]:contents'>
          <h1 className={cn(infoTitle, 'max-[761px]:[&:lang(es)]:text-[clamp(2.2rem,11.25vw,4rem)]')}>
            {m.nav_projects()}
          </h1>
          <p className='mt-4 text-[clamp(1.05rem,1.42vw,1.25rem)] text-pretty text-link max-[761px]:col-span-full max-[761px]:row-start-2 max-[761px]:m-0'>
            {m.command_projects()}
          </p>
        </div>
        <ExternalLink
          href={SITE.socials.github}
          aria-label='GitHub'
          className={cn(
            actionStyle,
            'shrink-0 gap-[.55rem]! px-4! text-[.94rem]! max-[761px]:col-start-2 max-[761px]:row-start-1 max-[761px]:min-h-11! max-[761px]:px-[.8rem]! max-[481px]:w-11 max-[481px]:px-0! min-[761px]:min-h-[2.6rem] max-[481px]:[&>svg]:size-5',
          )}
        >
          <SiGithub aria-hidden='true' />
          <span className='max-[481px]:hidden'>GitHub</span>
        </ExternalLink>
      </div>
      {!searching && featured.length > 0 && (
        <section
          aria-label={m.studio_featured()}
          className={cn(
            displayCase,
            'grid grid-cols-3 before:absolute before:inset-x-0 before:top-[52%] before:bottom-0 before:-z-1 before:bg-[linear-gradient(transparent,var(--paper)_80%)] max-[761px]:grid-cols-1 max-[761px]:before:hidden',
          )}
        >
          {featured.map((project) => (
            <ProjectCard variant='gallery' project={project} key={project.slug} preview={!!preview} />
          ))}
        </section>
      )}
      <section
        aria-labelledby='archive-title'
        className={cn(!searching && 'mt-[clamp(3.2rem,5vw,5rem)] max-[761px]:mt-10')}
      >
        <div className='mb-[1.45rem] flex flex-wrap items-center justify-between gap-4 max-[761px]:mb-[1.1rem]'>
          <h2
            id='archive-title'
            className='flex items-center gap-[.85rem] text-[clamp(1.7rem,2.3vw,2.05rem)] leading-[1.22] font-[570] tracking-[-.04em] in-[:is(:lang(zh),:lang(ja))]:tracking-normal max-[761px]:gap-[.52rem] max-[761px]:text-[clamp(1.38rem,6.25vw,1.7rem)] max-[761px]:text-balance'
          >
            {searching ? m.common_search_results() : m.studio_other_projects()}
            <output
              aria-live='polite'
              className='rounded-[6px] bg-muted px-[.46rem] py-[.2rem] font-mono text-[.96rem]/[normal] font-[450] tracking-[-.03em] text-muted-foreground'
            >
              {rows.length}
            </output>
          </h2>
          <div
            className={cn('flex min-w-0 items-center gap-[.65rem] max-[761px]:w-full max-[481px]:gap-2', catalogIcon)}
          >
            <label className={cn(catalogSearch, 'max-[481px]:flex-1')}>
              <SearchIcon aria-hidden='true' />
              <input
                type='search'
                autoComplete='off'
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                }}
                className='h-full w-[14.7rem] min-w-0 appearance-none pr-[.9rem] pl-10 outline-none! placeholder:text-muted-foreground max-[761px]:w-full max-[761px]:text-base'
                placeholder={m.studio_search_projects()}
                aria-label={m.studio_search_projects()}
              />
            </label>
            <ResponsiveSelect
              containerClassName={cn(
                catalogSort,
                'shrink-0 max-[761px]:max-w-[49%] max-[481px]:w-11 max-[481px]:overflow-clip max-[481px]:[&>svg:last-child]:hidden',
                sort !== 'newest' &&
                  'max-[481px]:border-foreground! max-[481px]:bg-foreground! max-[481px]:[&>svg]:text-background!',
              )}
              startIcon={<ListFilterIcon aria-hidden='true' className='min-[481px]:max-[521px]:hidden' />}
              className='max-[521px]:pl-3 max-[481px]:absolute max-[481px]:inset-0 max-[481px]:max-w-full max-[481px]:appearance-none! max-[481px]:overflow-hidden max-[481px]:p-0 max-[481px]:opacity-0'
              value={sort}
              title={`${m.studio_order()} · ${options[sort]}`}
              aria-label={m.studio_order()}
              options={Object.entries(options).map(([value, label]) => ({ value, label }))}
              onValueChange={(value) => {
                const result = filters.shape.sort.safeParse(value)
                if (result.success) setOrder(result.data)
              }}
            />
          </div>
        </div>
        {rows.map((project) => (
          <ProjectCard variant='row' project={project} key={project.slug} preview={!!preview} />
        ))}
        {rows.length === 0 && (
          <div className='border-y py-12 text-center text-link'>
            {m.command_none()}{' '}
            <button
              type='button'
              className='ml-4 text-foreground underline underline-offset-4'
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
            >
              {m.command_clear()}
            </button>
          </div>
        )}
      </section>
      <ProjectPreview
        from='/projects'
        projects={rows}
        featured={searching ? undefined : featured}
        slug={searchAll ? undefined : preview}
        shared={shared}
      />
    </div>
  )
}
