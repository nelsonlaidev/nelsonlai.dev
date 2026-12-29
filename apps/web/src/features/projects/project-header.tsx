import type { ProjectSummary, ProjectTransition } from './types'

import { SiGithub } from '@icons-pack/react-simple-icons'
import { cn } from '@nelsonlaidev/ui/cn'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@nelsonlaidev/ui/components/dialog'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { Link, useRouter } from '@tanstack/react-router'
import { ArrowUpRightIcon, ChevronLeftIcon, ChevronRightIcon, MaximizeIcon, XIcon } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { actionStyle, primaryActionStyle } from '@/components/action-styles'
import { adjacent, infoHeading, stepControls } from '@/features/pages/info-layout'
import { trackEvent } from '@/lib/analytics'
import { socialTitle } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { displayCase, projectCaption, stripe } from './catalog'
import { ProjectArt } from './project-art'
import { previewOptions } from './project-navigation'

type DetailProps = {
  project: ProjectSummary
  previous: ProjectSummary | undefined
  next: ProjectSummary | undefined
  from?: '/' | '/projects' | '.'
  shared: ProjectTransition | undefined
}

export function ProjectPreview(props: {
  projects: ProjectSummary[]
  featured?: ProjectSummary[]
  slug: string | undefined
  shared: ProjectTransition | undefined
  from: '/' | '/projects' | '.'
}) {
  const { projects, featured, slug, shared, from } = props
  const router = useRouter()

  // Keep the last project in the popup until its exit animation finishes.
  const [displayedSlug, setDisplayedSlug] = useState(slug)
  if (slug && displayedSlug !== slug) setDisplayedSlug(slug)

  const [transferred, setTransferred] = useState(false)
  const activeSlug = slug ?? displayedSlug
  const sequence = featured?.some((project) => project.slug === activeSlug) ? featured : projects
  const index = sequence.findIndex((project) => project.slug === activeSlug)
  const current = sequence[index]
  const open = !!slug && !!current
  const dialogRef = useRef<HTMLDivElement>(null)
  const enteredFromPageRef = useRef(!slug)
  const previousSlugRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (open) trackEvent('project_open')
  }, [open, slug])

  useLayoutEffect(() => {
    const previous = previousSlugRef.current
    previousSlugRef.current = slug
    if (!open) {
      enteredFromPageRef.current = true
      return
    }

    // A history replay has no source model, even when the original entry shared one.
    if (!previous) {
      const selector = ':active-view-transition-type(project)'
      setTransferred(CSS.supports(`selector(${selector})`) && document.documentElement.matches(selector))
    }

    const title = document.title
    const previewTitle = socialTitle(current.title)
    document.title = previewTitle

    const dialog = dialogRef.current
    if (dialog && previous && previous !== current.slug) {
      dialog.scrollTop = 0
      const direction = sequence.findIndex((item) => item.slug === previous) < index ? 'next' : 'previous'
      const target =
        dialog.querySelector<HTMLButtonElement>(`[data-step="${direction}"]:enabled`) ??
        dialog.querySelector<HTMLButtonElement>('[data-step]:enabled')
      target?.focus({ preventScroll: true })
    }

    return () => {
      if (document.title === previewTitle) document.title = title
    }
  }, [current, open, slug, sequence, index])

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (value) return
        if (enteredFromPageRef.current && router.history.canGoBack()) {
          router.history.back()
          return
        }

        void router.navigate({
          to: '.',
          replace: true,
          resetScroll: false,
          search: (previous) => ({ ...previous, projectPreview: undefined, shared: undefined, searchAll: undefined }),
        })
      }}
    >
      <DialogContent
        variant='panel'
        ref={dialogRef}
        showCloseButton={false}
        data-project-preview=''
        data-shared={transferred && shared ? shared : undefined}
        className={cn(
          'inset-0 m-auto block h-fit max-h-[92dvh] w-[min(92vw,100vw-38px)] max-w-148 translate-none overflow-auto overscroll-contain sm:max-w-148',
          'rounded-dialog border bg-background p-0 text-base text-foreground data-shared:animate-none!',
        )}
      >
        <DialogClose
          aria-label={m.common_labels_close()}
          className='sticky top-3 right-3.25 z-10 mt-3 mr-3 -mb-13 ml-auto grid size-10 place-items-center rounded-full border bg-background'
        >
          <XIcon aria-hidden='true' className='size-[1.2rem] stroke-[1.7]' />
        </DialogClose>

        {current && (
          <ProjectHeader
            key={current.slug}
            project={current}
            previous={sequence[index - 1]}
            next={sequence[index + 1]}
            from={from}
            shared={shared}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

export function ProjectHeader(props: DetailProps) {
  const { project, previous, next, from, shared } = props
  const router = useRouter()
  const { slug, title, github, homepage, dateCreated, techstack } = project
  const { note, summary } = projectCaption(project)
  const created = new Intl.DateTimeFormat(getLocale(), { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(dateCreated),
  )
  const Heading = from ? DialogTitle : 'h1'
  const action = cn(
    from && 'h-[2.65rem] min-h-[2.65rem]! min-[521px]:px-4! min-[521px]:text-compact!',
    'max-[521px]:px-[.72rem]! max-[521px]:text-detail!',
  )

  return (
    <>
      <article
        data-project-detail=''
        className={cn(
          !from &&
            'grid items-center gap-8 min-[761px]:grid-cols-[44%_1fr] min-[761px]:gap-[4%] min-[961px]:grid-cols-[49%_1fr] min-[961px]:gap-[6%]',
        )}
      >
        <div
          className={cn(
            displayCase,
            stripe,
            'grid place-items-center',
            from
              ? 'rounded-none border-0 border-b border-border'
              : 'h-full min-[761px]:min-h-[clamp(22rem,35vw,32rem)]',
          )}
          style={project.featured ? { '--model-name': `var(--transfer-${project.featured}, none)` } : undefined}
        >
          <ProjectArt
            project={project}
            className={cn(
              from
                ? 'w-[min(75%,44vh)] [@media(max-height:500px)]:w-[min(70%,46dvh)]'
                : 'w-[95%] max-[761px]:w-[90%] max-[761px]:max-w-100',
              shared && '[view-transition-name:var(--model-name)]',
            )}
          />
        </div>
        <div
          className={cn(
            'min-w-0 wrap-anywhere',
            from && 'px-[1.85rem] py-[1.6rem] max-[521px]:p-5 short-screen:px-[1.4rem] short-screen:py-4',
          )}
        >
          <Heading
            className={
              from
                ? infoHeading
                : 'ml-[-.056em] text-[clamp(3rem,5vw,4.65rem)] leading-display font-heading tracking-display'
            }
          >
            {title}
          </Heading>
          <p
            className={cn(
              'font-emphasis text-pretty',
              from ? 'my-1 text-[1.08rem]/[1.62] tracking-[-.019em]' : 'mt-[.65rem] mb-[.8rem] text-[1.22rem]/[1.62]',
            )}
          >
            {summary}
          </p>
          {note && (
            <p
              className={cn(
                'text-pretty text-copy',
                from ? 'my-[.7rem] leading-[1.62] tracking-[-.019em]' : 'my-4 text-[1.05rem]/[1.62]',
              )}
            >
              {note}
            </p>
          )}
          <dl
            className={cn(
              'border-b text-[.915rem] text-copy [&_dd]:text-right [&_dd]:text-foreground [&_dt]:shrink-0 [&>div]:flex [&>div]:justify-between [&>div]:gap-6 [&>div]:border-t max-[521px]:[&>div]:gap-[.7rem] max-[481px]:[&>div]:flex-wrap',
              from ? 'mt-[.95rem] mb-[1.2rem] [&>div]:py-[.45rem]' : 'mt-[1.4rem] mb-[1.6rem] [&>div]:py-[.72rem]',
            )}
          >
            <div>
              <dt>{m.studio_created()}</dt>
              <dd>{created}</dd>
            </div>
            <div>
              <dt>{m.studio_stack()}</dt>
              <dd>{techstack.join(' · ')}</dd>
            </div>
          </dl>
          <div className='flex flex-wrap items-center gap-[.65rem] max-[521px]:gap-[.45rem] min-[521px]:max-[801px]:justify-center'>
            {github && (
              <ExternalLink className={cn(primaryActionStyle, action)} href={github}>
                <SiGithub aria-hidden='true' /> GitHub
              </ExternalLink>
            )}
            {homepage && (
              <ExternalLink className={cn(actionStyle, action)} href={homepage}>
                <ArrowUpRightIcon aria-hidden='true' />
                {m.studio_visit()}
              </ExternalLink>
            )}
          </div>
        </div>
      </article>
      {from ? (
        <div className='flex items-center justify-between gap-2 border-t px-[1.85rem] py-[.65rem] text-compact text-copy max-[521px]:px-5 max-[521px]:text-[.87rem]'>
          <Link
            to='/projects/$slug'
            params={{ slug }}
            replace
            className='flex min-h-11 items-center gap-2 hover:text-foreground'
          >
            <MaximizeIcon aria-hidden='true' className='size-[1.1rem]' />
            {m.studio_full_page()}
          </Link>
          <div className={stepControls}>
            {(
              [
                ['previous', previous, m.studio_prev(), ChevronLeftIcon],
                ['next', next, m.studio_next(), ChevronRightIcon],
              ] as const
            ).map(([direction, target, label, Icon]) => (
              <button
                key={direction}
                type='button'
                data-step={direction}
                data-press=''
                disabled={!target}
                aria-label={label}
                title={target?.title}
                onClick={() => {
                  if (target)
                    void router.navigate({
                      ...previewOptions(from, target.slug, {
                        shared: shared ? 'advanced' : false,
                        searchAll: from === '.',
                      }),
                      replace: true,
                    })
                }}
              >
                <Icon />
              </button>
            ))}
          </div>
        </div>
      ) : (
        (previous ?? next) && (
          <nav aria-label={m.nav_projects()} className='mt-14 grid grid-cols-2 gap-4 border-t pt-6 max-[761px]:mt-8'>
            {previous && (
              <Link to='/projects/$slug' params={{ slug: previous.slug }} rel='prev' className={adjacent}>
                <small>{m.studio_prev()}</small>
                <strong>{previous.title}</strong>
              </Link>
            )}
            {next && (
              <Link
                to='/projects/$slug'
                params={{ slug: next.slug }}
                rel='next'
                className={cn(adjacent, 'col-start-2 ml-auto text-right')}
              >
                <small>{m.studio_next()}</small>
                <strong>{next.title}</strong>
              </Link>
            )}
          </nav>
        )
      )}
    </>
  )
}
