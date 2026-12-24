import type { ProjectSummary, ProjectTransition } from './types'

import { cx, sva } from '@detent/ui/css'
import { Link } from '@tanstack/react-router'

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

const projectCard = sva({
  slots: [
    'root',
    'expand',
    'frame',
    'art',
    'content',
    'title',
    'description',
    'tags',
    'rowTitle',
    'summary',
    'language',
    'year',
  ],
  base: {
    root: { position: 'relative', minWidth: '0', overflowWrap: 'anywhere', '& svg': { flexShrink: '0' } },
    expand: {
      height: '[1.2rem]',
      _motionSafe: {
        transitionDuration: '[215ms, 155ms]',
        transitionProperty: 'translate, color',
        transitionTimingFunction: '[var(--motion-out), ease]',
        _groupHover: { translate: '[0.125rem -0.125rem]' },
        ':where(.group):focus-visible &': { translate: '[0.125rem -0.125rem]' },
      },
    },
    frame: { placeItems: 'center', display: 'grid' },
    title: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      fontWeight: 'heading',
    },
    description: { color: 'copy', textWrap: 'pretty' },
    tags: {
      display: 'block',
      marginTop: '[.9rem]',
      color: 'muted-foreground',
      fontFamily: 'mono',
      fontSize: '[.8rem]',
      letterSpacing: 'subheading',
      lineHeight: 'normal',
    },
    rowTitle: {
      display: 'flex',
      gap: '4',
      alignItems: 'center',
      fontSize: '[1.14rem]',
      fontWeight: '[550]',
      letterSpacing: '[-.032em]',
      _groupHover: {
        textDecorationLine: 'underline',
        textDecorationColor: 'var(--orange)',
        textDecorationThickness: '1px',
        textUnderlineOffset: '5px',
        '& > svg': { color: 'signal-ink' },
      },
      '@media (width < 961px)': { gap: '[.6rem]' },
      '& > svg': { flexShrink: '0', strokeWidth: '1.7', boxSize: '[1.32rem]', color: 'copy' },
    },
    summary: {
      color: 'copy',
      '@media (width < 761px)': { gridRowStart: '2', gridColumn: '1 / -1', paddingLeft: '[1.95rem]' },
    },
    language: {
      display: 'flex',
      gap: '[.6rem]',
      alignItems: 'center',
      color: 'copy',
      fontFamily: 'mono',
      fontSize: 'sm',
      letterSpacing: '[-.035em]',
      lineHeight: 'normal',
      _before: { content: '""', borderRadius: 'full', boxSize: '2', backgroundColor: 'language.default' },
      '&[data-language=Go]': { _before: { content: '""', backgroundColor: 'language.go' } },
      '&[data-language=Rust]': { _before: { content: '""', backgroundColor: 'language.rust' } },
      '@media (width < 761px)': { display: 'none' },
    },
    year: {
      marginRight: '6',
      color: 'muted-foreground',
      fontFamily: 'mono',
      fontSize: 'sm',
      letterSpacing: '[-.035em]',
      lineHeight: 'normal',
      textAlign: 'right',
      '@media (width < 761px)': { marginRight: '0' },
      '@media (width >= 761px)': { '@media (width < 961px)': { marginRight: '[.65rem]' } },
    },
  },
  variants: {
    variant: {
      home: {
        root: {
          display: 'block',
          alignSelf: 'flex-start',
          borderRadius: '[17px]',
          '@media (width >= 561px)': {
            _mobile: { display: 'grid', gap: '[6%]', alignItems: 'center', gridTemplateColumns: '44% auto' },
          },
        },
        expand: {
          width: '4.25',
          opacity: 0.56,
          _groupHover: { opacity: 1 },
          _motionSafe: { _groupHover: { transform: 'scale(1.14)' } },
        },
        frame: {
          position: 'relative',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gridTemplateRows: 'minmax(0, 1fr)',
          aspectRatio: '[1.6]',
          borderColor: 'var(--rim)',
          borderRadius: '[1rem]',
          borderWidth: '1px',
          backgroundImage: '[radial-gradient(ellipse at 37% 10%, {colors.background} -28%, {colors.card} 92%)]',
          overflow: 'hidden',
          _dark: { backgroundImage: '[radial-gradient(ellipse at 65% 8%, #39393b, #1b1b1c 97%)]' },
          _before: {
            content: '""',
            position: 'absolute',
            left: '3.75',
            top: '3.25',
            width: '[2.8125rem]',
            height: '1.25',
            backgroundImage: 'var(--project-stripe)',
            opacity: 0.72,
          },
        },
        art: { width: '[92%]' },
        content: {
          marginTop: '[1.15rem]',
          '@media (width < 561px)': { marginTop: '[.9rem]' },
          '@media (width >= 561px)': { _mobile: { marginTop: '0' } },
        },
        title: {
          fontSize: '[1.43rem]',
          letterSpacing: '[-.045em]',
          textDecorationThickness: '1px',
          _groupHover: {
            textDecorationLine: 'underline',
            textDecorationColor: 'var(--orange)',
            textUnderlineOffset: '5px',
          },
          '@media (width < 921px)': { fontSize: '[1.25rem]' },
          '@media (width < 561px)': { fontSize: '[1.35rem]' },
        },
        description: {
          maxWidth: '[34ch]',
          marginTop: '[.38rem]',
          fontSize: '[1.02rem]',
          lineHeight: '[1.57]',
          _mobile: { fontSize: 'md', lineHeight: '[1.57]' },
          '@media (width < 561px)': { maxWidth: '[none]', marginTop: '[.2rem]' },
        },
      },
      gallery: {
        root: {
          display: 'flex',
          flexDirection: 'column',
          paddingTop: '[1.05rem]',
          '&:not(:first-child)': {
            _before: {
              content: '""',
              borderStyle: 'dashed',
              position: 'absolute',
              borderColor: 'var(--edge)',
              '@media (width >= 761px)': { insetBlock: '5', left: '0', borderLeftWidth: '1px' },
            },
          },
          _focusVisible: { outlineOffset: '[-4px]', borderRadius: '2xl' },
          '@media (width < 961px)': { _after: { content: '""', left: '[1.13rem]', top: '4', width: '8' } },
          '@media (width < 761px)': {
            display: 'grid',
            alignItems: 'center',
            gridTemplateColumns: '43% 1fr',
            paddingInline: '2',
            paddingBlock: '[.7rem]',
            '&:not(:first-child)': {
              _before: {
                content: '""',
                insetInline: '4',
                top: '0',
                borderTopWidth: '1px',
              },
            },
            _after: { content: '""', display: 'none' },
          },
          '@media (width < 391px)': { paddingInline: '[.2rem]', paddingBlock: '4' },
        },
        expand: {
          width: '[1.1rem]',
          color: 'muted-foreground',
          _groupHover: { color: 'signal-ink' },
          ':where(.group):focus-visible &': { color: 'signal-ink' },
          '@media (width < 761px)': { width: '4' },
        },
        art: { width: '[95%]', '@media (width < 761px)': { width: 'full' } },
        content: {
          marginTop: '[.4rem]',
          paddingInline: '[clamp(1.25rem, 2vw, 2.15rem)]',
          paddingBottom: '[1.7rem]',
          paddingTop: '[.1rem]',
          '@media (width < 961px)': { paddingInline: '[1.15rem]' },
          '@media (width < 761px)': {
            margin: '0',
            paddingBlock: '0',
            paddingLeft: '[.55rem]',
            paddingRight: '3',
          },
          '@media (width < 391px)': { paddingLeft: '1', paddingRight: '[.65rem]' },
        },
        title: {
          fontSize: '[clamp(1.35rem, 1.9vw, 1.75rem)]',
          letterSpacing: '[-.044em]',
          lineHeight: 'heading',
          '@media (width < 391px)': { fontSize: '[1.2rem]' },
        },
        description: {
          marginTop: '[.35rem]',
          '@media (width < 761px)': { marginTop: '1', fontSize: '[.95rem]', lineHeight: 'control' },
          '@media (width < 391px)': { fontSize: '[.9rem]' },
        },
      },
      row: {
        root: {
          display: 'grid',
          gap: '4',
          alignItems: 'center',
          gridTemplateColumns: '20% 1fr 15% 8% 1.25rem',
          borderTopWidth: '1px',
          paddingInline: '[.2rem]',
          paddingBlock: '[1.37rem]',
          _last: { borderBottomWidth: '1px' },
          '@media (width < 761px)': {
            columnGap: '[.8rem]',
            gridTemplateColumns: '1fr auto 1.1rem',
            rowGap: '[.35rem]',
            paddingBlock: '[1.15rem]',
          },
          '@media (width < 521px)': { fontSize: '[.95rem]' },
          '@media (width >= 761px)': {
            '@media (width < 961px)': { gap: '[.65rem]', gridTemplateColumns: '21% 1fr 16% 9% 1rem' },
          },
        },
        expand: { width: '[1.1rem]', color: 'muted-foreground', _groupHover: { color: 'signal-ink' } },
      },
    },
    preview: { false: { art: { viewTransitionName: 'var(--model-name)' } } },
  },
})

export function ProjectCard(props: { project: ProjectSummary; variant: 'home' | 'gallery' | 'row'; preview: boolean }) {
  const { project, variant, preview } = props
  const { slug, title } = project
  const { card, tags, summary } = projectCaption(project)
  const styles = projectCard({ variant, preview })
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
      className={styles.expand}
    >
      <path d='M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5' />
    </svg>
  )

  return (
    <Link
      {...previewOptions(home ? '/' : '/projects', slug, row ? false : (project.featured ?? false))}
      data-project-card={variant}
      style={project.featured ? { '--model-name': `var(--transfer-${project.featured}, none)` } : undefined}
      className={cx('group', styles.root, variant === 'gallery' && stripe)}
    >
      {row ? (
        <>
          <strong className={styles.rowTitle}>
            <ProjectIcon icon={project.icon} />
            {title}
          </strong>
          <span className={styles.summary}>{summary}</span>
          <span className={styles.language} data-language={language}>
            {language}
          </span>
          <span className={styles.year}>{project.dateCreated.slice(0, 4)}</span>
          {expand}
        </>
      ) : (
        <>
          <div className={styles.frame}>
            <ProjectArt loading={home ? 'lazy' : 'eager'} project={project} className={styles.art} />
          </div>
          <div className={styles.content}>
            <Heading className={styles.title}>
              {title}
              {expand}
            </Heading>
            <p className={styles.description}>{home ? card : summary}</p>
            {home && <span className={styles.tags}>{tags}</span>}
          </div>
        </>
      )}
    </Link>
  )
}
