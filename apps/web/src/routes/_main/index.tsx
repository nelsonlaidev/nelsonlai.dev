import { createFileRoute } from '@tanstack/react-router'

import { getPosts } from '@/features/posts/posts.functions'
import { pageWidth } from '@/features/projects/catalog'
import { ProjectCard } from '@/features/projects/project-card'
import { ProjectPreview } from '@/features/projects/project-header'
import { getProjects } from '@/features/projects/projects.functions'
import { createJsonLdWebSite } from '@/lib/json-ld'
import { createSeoHead } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { AboutMe } from './-components/home/about-me'
import { Hero } from './-components/home/hero'
import { instrumentArtwork } from './-components/home/instrument-artwork'
import { LatestArticles } from './-components/home/latest-articles'
import { Section } from './-components/home/section'

export const Route = createFileRoute('/_main/')({
  loader: async () => {
    const locale = getLocale()
    const [projects, posts] = await Promise.all([
      getProjects({ data: { locale, limit: 3, featuredOnly: true } }),
      getPosts({ data: { locale, limit: 3 } }),
    ])

    return { projects, posts, locale }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { locale } = loaderData
    const description = m.metadata_site_description({}, { locale })
    const pathname = '/'

    const head = createSeoHead({
      title: null,
      description,
      pathname,
      locale,
      jsonLd: createJsonLdWebSite({
        description,
        locale,
      }),
    })

    // The browser discovers the eager light image in the HTML. Start the night
    // image before hydration when the root script finds a dark preference.
    return {
      ...head,
      scripts: [
        ...head.scripts,
        {
          children: `if (document.documentElement.dataset.theme === 'dark') {
            const { sizes, srcSet, src } = ${JSON.stringify(instrumentArtwork.dark)}
            const artwork = new Image()
            artwork.fetchPriority = 'high'
            artwork.sizes = sizes
            artwork.srcset = srcSet
            artwork.src = src
          }`,
        },
      ],
    }
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { projects, posts } = Route.useLoaderData()
  const { projectPreview: preview, shared, searchAll } = Route.useSearch()

  return (
    <div className={pageWidth}>
      <Hero projects={projects} preview={preview} />
      <Section id='projects' title={m.studio_featured()} link={m.projects_all()}>
        <div className='grid grid-cols-3 gap-[2.2%] max-[801px]:grid-cols-1 max-[801px]:gap-8'>
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} variant='home' preview={!!preview} />
          ))}
        </div>
        {projects.length === 0 && <p>{m.projects_empty()}</p>}
      </Section>
      <LatestArticles posts={posts} />
      <AboutMe />
      <ProjectPreview from='/' projects={projects} slug={searchAll ? undefined : preview} shared={shared} />
    </div>
  )
}
