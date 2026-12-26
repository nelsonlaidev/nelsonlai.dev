import { ExternalLink } from '@detent/ui/components/external-link'
import { ResponsiveSelect } from '@detent/ui/components/select'
import { css, cx } from '@detent/ui/css'
import { SiGithub } from '@icons-pack/react-simple-icons'
import { createFileRoute, notFound, useHydrated } from '@tanstack/react-router'
import { ListFilterIcon, SearchIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import * as z from 'zod'

import { actionStyle, collectionAction } from '@/components/action-styles'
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
    <div className={cx(infoPage, css({ paddingBottom: '24', _below761: { paddingBottom: '16' } }))}>
      <div
        className={css({
          display: 'flex',
          gap: '4',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginBottom: 'var(--page-gap)',
          _below761: {
            display: 'grid',
            alignItems: 'center',
            columnGap: '2',
            gridTemplateColumns: 'minmax(0, 1fr) auto',
            rowGap: '[.85rem]',
          },
        })}
      >
        <div className={css({ _below761: { display: 'contents' } })}>
          <h1
            className={css(infoTitle, {
              _below761: { '&:lang(es)': { fontSize: '[clamp(2.2rem, 11.25vw, 4rem)]' } },
            })}
          >
            {m.nav_projects()}
          </h1>
          <p
            className={css({
              marginTop: '4',
              color: 'copy',
              textWrap: 'pretty',
              fontSize: '[clamp(1.05rem, 1.42vw, 1.25rem)]',
              _below761: { gridColumn: '1 / -1', margin: '0', gridRowStart: '2' },
            })}
          >
            {m.command_projects()}
          </p>
        </div>
        <ExternalLink
          href={SITE.socials.github}
          aria-label='GitHub'
          className={cx(
            actionStyle,
            css(collectionAction, {
              flexShrink: '0',
              _below761: {
                gridColumnStart: '2',
                paddingInline: '[.8rem]',
                gridRowStart: '1',
              },
              _below481: { width: '11', paddingInline: '0', '& > svg': { boxSize: '5' } },
            }),
          )}
        >
          <SiGithub aria-hidden='true' />
          <span className={css({ _below481: { display: 'none' } })}>GitHub</span>
        </ExternalLink>
      </div>
      {!searching && featured.length > 0 && (
        <section
          aria-label={m.studio_featured()}
          className={cx(
            displayCase,
            css({
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              _before: {
                zIndex: '[calc(1 * -1)]',
                insetInline: '0',
                position: 'absolute',
                bottom: '0',
                top: '[52%]',
                backgroundImage: '[linear-gradient(transparent, var(--paper) 80%)]',
                content: '""',
              },
              _below761: {
                gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
                _before: { display: 'none', content: '""' },
              },
            }),
          )}
        >
          {featured.map((project) => (
            <ProjectCard variant='gallery' project={project} key={project.slug} preview={!!preview} />
          ))}
        </section>
      )}
      <section
        aria-labelledby='archive-title'
        className={
          searching ? undefined : css({ marginTop: '[clamp(3.2rem, 5vw, 5rem)]', _below761: { marginTop: '10' } })
        }
      >
        <div
          className={css({
            display: 'flex',
            gap: '4',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '[1.45rem]',
            flexWrap: 'wrap',
            _below761: { marginBottom: '[1.1rem]' },
          })}
        >
          <h2
            id='archive-title'
            className={css({
              display: 'flex',
              gap: '[.85rem]',
              alignItems: 'center',
              fontSize: '[clamp(1.7rem, 2.3vw, 2.05rem)]',
              fontWeight: 'heading',
              letterSpacing: 'heading',
              lineHeight: 'heading',
              _cjk: { letterSpacing: 'normal' },
              _below761: {
                gap: '[.52rem]',
                textWrap: 'balance',
                fontSize: '[clamp(1.38rem, 6.25vw, 1.7rem)]',
              },
            })}
          >
            {searching ? m.common_search_results() : m.studio_other_projects()}
            <output
              aria-live='polite'
              className={css({
                borderRadius: '[6px]',
                paddingInline: '[.46rem]',
                paddingBlock: '[.2rem]',
                color: 'muted-foreground',
                fontFamily: 'mono',
                fontSize: '[.96rem]',
                fontWeight: 'book',
                letterSpacing: 'subheading',
                lineHeight: 'normal',
                backgroundColor: 'muted',
              })}
            >
              {rows.length}
            </output>
          </h2>
          <div
            className={cx(
              css({
                display: 'flex',
                gap: '[.65rem]',
                alignItems: 'center',
                minWidth: '0',
                _below761: { width: 'full' },
                _below481: { gap: '2' },
              }),
              catalogIcon,
            )}
          >
            <label className={cx(catalogSearch, css({ _below481: { flex: '1' } }))}>
              <SearchIcon aria-hidden='true' />
              <input
                type='search'
                autoComplete='off'
                ref={inputRef}
                disabled={!hydrated}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                }}
                className={css({
                  appearance: 'none',
                  minWidth: '0',
                  width: '[14.7rem]',
                  height: 'full',
                  paddingLeft: '10',
                  paddingRight: '[.9rem]',
                  outlineStyle: 'none',
                  _placeholder: { color: 'muted-foreground' },
                  _below761: { width: 'full', fontSize: 'md', lineHeight: 'body' },
                })}
                placeholder={m.studio_search_projects()}
                aria-label={m.studio_search_projects()}
              />
            </label>
            <ResponsiveSelect
              containerClassName={cx(
                catalogSort,
                css({
                  flexShrink: '0',
                  _below761: { maxWidth: '[49%]' },
                  _below481: {
                    width: '11',
                    overflow: 'clip',
                    '& > svg:last-child': { display: 'none' },
                  },
                }),
                sort !== 'newest' &&
                  css({
                    _below481: {
                      borderColor: 'foreground',
                      backgroundColor: 'foreground',
                      '& > svg': { color: 'background' },
                    },
                  }),
              )}
              startIcon={
                <ListFilterIcon
                  aria-hidden='true'
                  className={css({ '@media (width >= 481px)': { '@media (width < 521px)': { display: 'none' } } })}
                />
              }
              className={css({
                '@media (width < 521px)': { paddingLeft: '3' },
                _below481: {
                  appearance: 'none',
                  inset: '0',
                  position: 'absolute',
                  maxWidth: 'full',
                  padding: '0',
                  opacity: 0,
                  overflow: 'hidden',
                },
              })}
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
          <div className={css({ borderBlockWidth: '1px', paddingBlock: '12', color: 'copy', textAlign: 'center' })}>
            {m.command_none()}{' '}
            <button
              type='button'
              className={css({
                marginLeft: '4',
                color: 'foreground',
                textUnderlineOffset: '4px',
                textDecorationLine: 'underline',
              })}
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
