import type { ProjectSummary, ProjectTransition } from './types'

import { Link } from '@tanstack/react-router'
import { cn } from 'cn'

import { projectCaption, stripe } from './catalog'
import { ProjectArt, ProjectIcon } from './project-art'

export function projectSearch(search: Record<string, unknown>): {
  projectPreview?: string
  shared?: ProjectTransition
  searchAll?: boolean
} {
  return {
    projectPreview: typeof search.projectPreview === 'string' ? search.projectPreview : undefined,
    searchAll: search.searchAll === true ? true : undefined,
    shared:
      search.shared === 1 || search.shared === 2 || search.shared === 3 || search.shared === 'advanced'
        ? search.shared
        : undefined,
  }
}

export function previewOptions(to: string, slug: string, shared: ProjectTransition, searchAll = false) {
  return {
    to,
    search: (previous: Record<string, unknown>) => ({
      ...previous,
      projectPreview: slug,
      shared: shared || undefined,
      searchAll: searchAll || undefined,
    }),
    mask: { to: '/projects/$slug' as const, params: { slug } },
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

export function ProjectCard(props: { project: ProjectSummary; variant: 'home' | 'gallery' | 'row'; preview: boolean }) {
  const { project, variant, preview } = props
  const { slug, title } = project
  const { card, tags, summary } = projectCaption(project)
  const home = variant === 'home'
  const row = variant === 'row'
  const Heading = home ? 'h3' : 'h2'
  const language = project.programmingLanguages?.[0] ?? project.techstack[0]
  const expand = (
    <svg
      aria-hidden='true'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={1.7}
      strokeLinecap='round'
      strokeLinejoin='round'
      className={cn(
        'h-[1.2rem] motion-safe:transition-[translate,color] motion-safe:duration-[215ms,155ms] motion-safe:ease-[var(--motion-out),ease] motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-focus-visible:translate-x-0.5 motion-safe:group-focus-visible:-translate-y-0.5',
        home
          ? 'w-4.25 opacity-56 group-hover:opacity-100 motion-safe:group-hover:transform-[scale(1.14)]'
          : cn(
              'w-[1.1rem] text-muted-foreground group-hover:text-signal-ink',
              !row && 'group-focus-visible:text-signal-ink max-[761px]:w-4',
            ),
      )}
    >
      <path d='M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5' />
    </svg>
  )

  return (
    <Link
      {...previewOptions(home ? '/' : '/projects', slug, row ? false : (project.featured ?? false))}
      data-project-card={variant}
      style={project.featured ? { '--model-name': `var(--transfer-${project.featured}, none)` } : undefined}
      className={cn(
        'group relative min-w-0 wrap-anywhere [&_svg]:shrink-0',
        row &&
          'grid grid-cols-[20%_1fr_15%_8%_1.25rem] items-center gap-4 border-t px-[.2rem] py-[1.37rem] last:border-b max-[761px]:grid-cols-[1fr_auto_1.1rem] max-[761px]:gap-x-[.8rem] max-[761px]:gap-y-[.35rem] max-[761px]:py-[1.15rem] max-[521px]:text-[.95rem] min-[761px]:max-[961px]:grid-cols-[21%_1fr_16%_9%_1rem] min-[761px]:max-[961px]:gap-[.65rem]',
        home &&
          'block self-start rounded-[17px] min-[561px]:max-[801px]:grid min-[561px]:max-[801px]:grid-cols-[44%_auto] min-[561px]:max-[801px]:items-center min-[561px]:max-[801px]:gap-[6%]',
        variant === 'gallery' && [
          'flex flex-col pt-[1.05rem] not-first:before:absolute not-first:before:inset-y-5 not-first:before:left-0 not-first:before:border-l not-first:before:border-dashed not-first:before:border-(--edge) focus-visible:rounded-2xl focus-visible:-outline-offset-4!',
          stripe,
          'max-[961px]:after:top-4 max-[961px]:after:left-[1.13rem] max-[961px]:after:w-8 max-[761px]:grid max-[761px]:grid-cols-[43%_1fr] max-[761px]:items-center max-[761px]:px-2 max-[761px]:py-[.7rem] max-[761px]:not-first:before:inset-x-4! max-[761px]:not-first:before:inset-y-auto! max-[761px]:not-first:before:top-0! max-[761px]:not-first:before:border-t max-[761px]:not-first:before:border-l-0! max-[761px]:after:hidden max-[391px]:px-[.2rem] max-[391px]:py-4',
        ],
      )}
    >
      {row ? (
        <>
          <strong className='flex items-center gap-4 text-[1.14rem] font-[550] tracking-[-.032em] group-hover:underline group-hover:decoration-(--orange) group-hover:decoration-1 group-hover:underline-offset-5 max-[961px]:gap-[.6rem] [&>svg]:size-[1.32rem] [&>svg]:shrink-0 [&>svg]:stroke-[1.7] [&>svg]:text-link group-hover:[&>svg]:text-signal-ink'>
            <ProjectIcon icon={project.icon} />
            {title}
          </strong>
          <span className='text-link max-[761px]:col-span-full max-[761px]:row-start-2 max-[761px]:pl-[1.95rem]'>
            {summary}
          </span>
          <span
            className='flex items-center gap-[.6rem] font-mono text-sm/[normal] tracking-[-.035em] text-link before:size-2 before:rounded-full before:bg-[#377ac1] data-[language=Go]:before:bg-[#00a5bf] data-[language=Rust]:before:bg-[#d77744] max-[761px]:hidden'
            data-language={language}
          >
            {language}
          </span>
          <span className='mr-6 text-right font-mono text-sm/[normal] tracking-[-.035em] text-muted-foreground max-[761px]:mr-0 min-[761px]:max-[961px]:mr-[.65rem]'>
            {project.dateCreated.slice(0, 4)}
          </span>
          {expand}
        </>
      ) : (
        <>
          <div
            className={cn(
              'grid place-items-center',
              home && [
                'relative aspect-[1.6] grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] overflow-hidden rounded-[1rem] border border-(--rim) bg-[radial-gradient(ellipse_at_37%_10%,var(--bg)_-28%,var(--card)_92%)] in-data-[theme=dark]:bg-[radial-gradient(ellipse_at_65%_8%,#39393b,#1b1b1c_97%)]',
                'before:absolute before:top-3.25 before:left-3.75 before:h-1.25 before:w-11.25 before:bg-(image:--project-stripe) before:opacity-72',
              ],
            )}
          >
            <ProjectArt
              loading={home ? 'lazy' : 'eager'}
              project={project}
              className={cn(
                home ? 'w-[92%]' : 'w-[95%] max-[761px]:w-full',
                !preview && '[view-transition-name:var(--model-name)]',
              )}
            />
          </div>
          <div
            className={
              home
                ? 'mt-[1.15rem] max-[561px]:mt-[.9rem] min-[561px]:max-[801px]:mt-0'
                : 'mt-[.4rem] px-[clamp(1.25rem,2vw,2.15rem)] pt-[.1rem] pb-[1.7rem] max-[961px]:px-[1.15rem] max-[761px]:m-0 max-[761px]:py-0 max-[761px]:pr-3 max-[761px]:pl-[.55rem] max-[391px]:pr-[.65rem] max-[391px]:pl-1'
            }
          >
            <Heading
              className={cn(
                'flex items-center justify-between font-[570] tracking-[-.045em]',
                home
                  ? 'text-[1.43rem] decoration-1 group-hover:underline group-hover:decoration-(--orange) group-hover:underline-offset-5 max-[921px]:text-[1.25rem] max-[561px]:text-[1.35rem]'
                  : 'text-[clamp(1.35rem,1.9vw,1.75rem)] leading-[1.22] tracking-[-.044em] max-[391px]:text-[1.2rem]',
              )}
            >
              {title}
              {expand}
            </Heading>
            <p
              className={cn(
                'text-pretty text-link',
                home
                  ? 'mt-[.38rem] max-w-[34ch] text-[1.02rem]/[1.57] max-[801px]:text-base/[1.57] max-[561px]:mt-[.2rem] max-[561px]:max-w-none'
                  : 'mt-[.35rem] max-[761px]:mt-1 max-[761px]:text-[.95rem]/[1.4] max-[391px]:text-[.9rem]',
              )}
            >
              {home ? card : summary}
            </p>
            {home && (
              <span className='mt-[.9rem] block font-mono text-[.8rem]/[normal] tracking-[-.03em] text-muted-foreground'>
                {tags}
              </span>
            )}
          </div>
        </>
      )}
    </Link>
  )
}
