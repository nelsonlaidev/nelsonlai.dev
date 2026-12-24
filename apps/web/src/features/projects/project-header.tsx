import type { ProjectSummary, ProjectTransition } from './types'

import { Dialog, DialogClose, DialogContent, DialogTitle } from '@detent/ui/components/dialog'
import { ExternalLink } from '@detent/ui/components/external-link'
import { css, cx } from '@detent/ui/css'
import { SiGithub } from '@icons-pack/react-simple-icons'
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
import { previewOptions } from './project-card'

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
        className={css({
          display: 'block',
          inset: '0',
          translate: 'none',
          borderRadius: '[1.25rem]',
          borderWidth: '1px',
          maxWidth: '[37rem]',
          width: '[min(92vw, 100vw - 38px)]',
          height: 'fit',
          maxHeight: '[92dvh]',
          margin: 'auto',
          padding: '0',
          color: 'foreground',
          fontSize: 'md',
          lineHeight: 'body',
          backgroundColor: 'background',
          overflow: 'auto',
          overscrollBehavior: 'contain',
          sm: { maxWidth: '[37rem]' },
          '&[data-shared]': { animation: '[none]' },
        })}
      >
        <DialogClose
          aria-label={m.common_labels_close()}
          className={css({
            display: 'grid',
            zIndex: '[10]',
            position: 'sticky',
            right: '3.25',
            top: '3',
            borderRadius: 'full',
            borderWidth: '1px',
            boxSize: '10',
            marginBottom: '[-3.25rem]',
            marginLeft: 'auto',
            marginRight: '3',
            marginTop: '3',
            backgroundColor: 'background',
            placeItems: 'center',
          })}
        >
          <XIcon aria-hidden='true' className={css({ strokeWidth: '1.7', boxSize: '[1.2rem]' })} />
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
  const action = css(
    from && {
      height: '[2.65rem]',
      minHeight: '[2.65rem]',
      '@media (width >= 521px)': { paddingInline: '4', fontSize: '[.94rem]' },
    },
    { '@media (width < 521px)': { paddingInline: '[.72rem]', fontSize: '[.9rem]' } },
  )

  return (
    <>
      <article
        data-project-detail=''
        className={
          from
            ? undefined
            : css({
                display: 'grid',
                gap: '8',
                alignItems: 'center',
                '@media (width >= 761px)': { gap: '[4%]', gridTemplateColumns: '44% 1fr' },
                '@media (width >= 961px)': { gap: '[6%]', gridTemplateColumns: '49% 1fr' },
              })
        }
      >
        <div
          className={cx(
            displayCase,
            stripe,
            css({ display: 'grid', placeItems: 'center' }),
            from
              ? css({
                  borderInlineWidth: '0px',
                  borderColor: 'border',
                  borderBottomWidth: '1px',
                  borderTopWidth: '0px',
                  borderRadius: 'none',
                })
              : css({ height: 'full', '@media (width >= 761px)': { minHeight: '[clamp(22rem, 35vw, 32rem)]' } }),
          )}
          style={project.featured ? { '--model-name': `var(--transfer-${project.featured}, none)` } : undefined}
        >
          <ProjectArt
            project={project}
            className={css(
              from
                ? { width: '[min(75%, 44vh)]', '@media (max-height:500px)': { width: '[min(70%, 46dvh)]' } }
                : { width: '[95%]', '@media (width < 761px)': { maxWidth: '[25rem]', width: '[90%]' } },
              !!shared && { viewTransitionName: 'var(--model-name)' },
            )}
          />
        </div>
        <div
          className={css(
            { minWidth: '0', overflowWrap: 'anywhere' },
            from && {
              paddingInline: '[1.85rem]',
              paddingBlock: '[1.6rem]',
              '@media (width < 521px)': { padding: '5' },
              _shortScreen: { paddingInline: '[1.4rem]', paddingBlock: '4' },
            },
          )}
        >
          <Heading
            className={
              from
                ? infoHeading
                : css({
                    marginLeft: '[-.056em]',
                    fontSize: '[clamp(3rem, 5vw, 4.65rem)]',
                    fontWeight: 'heading',
                    letterSpacing: 'display',
                    lineHeight: 'display',
                  })
            }
          >
            {title}
          </Heading>
          <p
            className={css(
              { textWrap: 'pretty', fontWeight: 'emphasis' },
              from
                ? { marginBlock: '1', fontSize: '[1.08rem]', letterSpacing: '[-.019em]', lineHeight: '[1.62]' }
                : { marginBottom: '[.8rem]', marginTop: '[.65rem]', fontSize: '[1.22rem]', lineHeight: '[1.62]' },
            )}
          >
            {summary}
          </p>
          {note && (
            <p
              className={css(
                { color: 'copy', textWrap: 'pretty' },
                from
                  ? { marginBlock: '[.7rem]', letterSpacing: '[-.019em]', lineHeight: '[1.62]' }
                  : { marginBlock: '4', fontSize: '[1.05rem]', lineHeight: '[1.62]' },
              )}
            >
              {note}
            </p>
          )}
          <dl
            className={css(
              {
                borderBottomWidth: '1px',
                color: 'copy',
                fontSize: '[.915rem]',
                '& dd': { color: 'foreground', textAlign: 'right' },
                '& dt': { flexShrink: '0' },
                '& > div': { display: 'flex', gap: '6', justifyContent: 'space-between', borderTopWidth: '1px' },
                '@media (width < 521px)': { '& > div': { gap: '[.7rem]' } },
                '@media (width < 481px)': { '& > div': { flexWrap: 'wrap' } },
              },
              from
                ? { marginBottom: '[1.2rem]', marginTop: '[.95rem]', '& > div': { paddingBlock: '[.45rem]' } }
                : { marginBottom: '[1.6rem]', marginTop: '[1.4rem]', '& > div': { paddingBlock: '[.72rem]' } },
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
          <div
            className={css({
              display: 'flex',
              gap: '[.65rem]',
              alignItems: 'center',
              flexWrap: 'wrap',
              '@media (width < 521px)': { gap: '[.45rem]' },
              '@media (width >= 521px)': { _mobile: { justifyContent: 'center' } },
            })}
          >
            {github && (
              <ExternalLink className={cx(primaryActionStyle, action)} href={github}>
                <SiGithub aria-hidden='true' /> GitHub
              </ExternalLink>
            )}
            {homepage && (
              <ExternalLink className={cx(actionStyle, action)} href={homepage}>
                <ArrowUpRightIcon aria-hidden='true' />
                {m.studio_visit()}
              </ExternalLink>
            )}
          </div>
        </div>
      </article>
      {from ? (
        <div
          className={css({
            display: 'flex',
            gap: '2',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTopWidth: '1px',
            paddingInline: '[1.85rem]',
            paddingBlock: '[.65rem]',
            color: 'copy',
            fontSize: '[.94rem]',
            '@media (width < 521px)': { paddingInline: '5', fontSize: '[.87rem]' },
          })}
        >
          <Link
            to='/projects/$slug'
            params={{ slug }}
            replace
            className={css({
              display: 'flex',
              gap: '2',
              alignItems: 'center',
              minHeight: '11',
              _hover: { color: 'foreground' },
            })}
          >
            <MaximizeIcon aria-hidden='true' className={css({ boxSize: '[1.1rem]' })} />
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
                      ...previewOptions(from, target.slug, shared ? 'advanced' : false, from === '.'),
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
          <nav
            aria-label={m.nav_projects()}
            className={css({
              display: 'grid',
              gap: '4',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              borderTopWidth: '1px',
              marginTop: '14',
              paddingTop: '6',
              '@media (width < 761px)': { marginTop: '8' },
            })}
          >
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
                className={cx(adjacent, css({ gridColumnStart: '2', marginLeft: 'auto', textAlign: 'right' }))}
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
