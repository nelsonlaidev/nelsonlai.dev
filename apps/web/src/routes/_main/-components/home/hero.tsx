import type { ProjectSummary } from '@/features/projects/types'

import { ExternalLink } from '@detent/ui/components/external-link'
import { css } from '@detent/ui/css'
import { SiGithub, SiX } from '@icons-pack/react-simple-icons'
import { Link, useNavigate } from '@tanstack/react-router'
import { BookOpenIcon, LayersIcon, MailIcon } from 'lucide-react'

import { actionStyle, primaryActionStyle } from '@/components/action-styles'
import { previewOptions } from '@/features/projects/project-card'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'

import { Instrument } from './instrument'

export function Hero(props: { projects: ProjectSummary[]; preview: string | undefined }) {
  const { projects, preview } = props
  const navigate = useNavigate()

  return (
    <section
      id='home'
      className={css({
        display: 'grid',
        alignItems: 'center',
        gridTemplateColumns: '46% 54%',
        minHeight: '[clamp(520px, 44.7vw, 662px)]',
        paddingBottom: '[clamp(3rem, 4.55vw, 5.5rem)]',
        paddingTop: '[clamp(2.6rem, 4.1vw, 5rem)]',
        '@media (width < 1101px)': { gridTemplateColumns: '47% 53%', minHeight: '[30.625rem]' },
        '@media (width < 921px)': { minHeight: '[28.75rem]' },
        _mobile: {
          gap: '8',
          gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
          paddingBottom: '[2.8rem]',
          paddingTop: '[3.2rem]',
        },
        '@media (width < 541px)': { gap: '[1.65rem]', paddingBottom: '[2.3rem]', paddingTop: '[2.7rem]' },
        _shortPhone: { gap: '[1.05rem]', paddingBottom: '8', paddingTop: '[1.65rem]' },
        _shortScreen: {
          minHeight: '0',
          paddingBottom: '[1.65rem]',
          paddingTop: '[1.4rem]',
          '@media (width < 541px)': { gap: '[1.05rem]' },
        },
        _phoneLandscape: { gap: '4', gridTemplateColumns: 'minmax(0, 47fr) minmax(0, 53fr)' },
      })}
    >
      <div
        className={css({
          zIndex: '[1]',
          position: 'relative',
          minWidth: '0',
          paddingBottom: '[.1rem]',
          _mobile: { textAlign: 'center' },
          _phoneLandscape: { textAlign: 'start' },
        })}
      >
        <h1
          id='home-title'
          lang='en'
          className={css({
            marginLeft: '[-0.056em]',
            fontSize: '[clamp(4.4rem, 7.44vw, 6.75rem)]',
            fontWeight: 'heading',
            letterSpacing: 'display',
            lineHeight: 'display',
            whiteSpace: 'nowrap',
            '@media (width < 921px)': { fontSize: '[7.72vw]' },
            _mobile: { fontSize: '[clamp(3.1rem, 13.7vw, 5.5rem)]' },
            _phoneLandscape: { fontSize: '[7.15vw]' },
          })}
        >
          {SITE.author}
          <span
            className={css({
              display: 'inline-block',
              borderRadius: '[20%]',
              boxSize: '[.117em]',
              marginLeft: '[.063em]',
              backgroundColor: 'var(--orange)',
            })}
          />
        </h1>
        <p
          className={css({
            maxWidth: '[min(94%, 22.8em)]',
            marginBottom: '[2.04rem]',
            marginTop: '[1.4rem]',
            color: 'copy',
            textWrap: 'balance',
            fontSize: '[clamp(1.12rem, 1.53vw, 1.39rem)]',
            letterSpacing: '[-.019em]',
            lineHeight: 'copy',
            '@media (width < 1101px)': { maxWidth: '[94%]' },
            '@media (width < 921px)': { fontSize: '[1.085rem]' },
            _mobile: {
              maxWidth: '[25em]',
              marginInline: 'auto',
              marginBottom: '[1.6rem]',
              marginTop: '[1.15rem]',
              fontSize: '[1.1rem]',
            },
            '@media (width < 561px)': { maxWidth: '[23em]', fontSize: '[1.04rem]', lineHeight: '[1.56]' },
            _shortPhone: { marginBottom: '[1.15rem]', marginTop: '[.95rem]', fontSize: 'md', lineHeight: '[1.48]' },
            _shortScreen: {
              marginInline: 'auto',
              marginBottom: '4',
              marginTop: '[.8rem]',
              fontSize: 'md',
              lineHeight: 'compact',
            },
            _phoneLandscape: { maxWidth: '[32ch]', marginInline: '0' },
          })}
        >
          {m.metadata_site_description()}
        </p>
        <div
          className={css({
            display: 'flex',
            gap: '[.82rem]',
            alignItems: 'center',
            flexWrap: 'wrap',
            '@media (width < 921px)': { gap: '2.5' },
            _mobile: { justifyContent: 'center' },
            '@media (width < 366px)': { gap: '2', '& > a': { paddingInline: '2.5' } },
            _phoneLandscape: {
              gap: '[.4rem]',
              justifyContent: 'flex-start',
              '& > a': {
                gap: '[.4rem]',
                minHeight: '11',
                paddingInline: '[clamp(8px, 2.4vw - 7px, 14px)]',
                fontSize: '[.86rem]',
              },
            },
          })}
        >
          <Link to='/projects' className={primaryActionStyle}>
            <LayersIcon aria-hidden='true' />
            {m.home_site_projects()}
          </Link>
          <Link to='/blog' className={actionStyle}>
            <BookOpenIcon aria-hidden='true' />
            {m.studio_read()}
          </Link>
        </div>
        <div
          className={css({
            display: 'flex',
            gap: '5',
            alignItems: 'center',
            marginTop: '[1.74rem]',
            color: 'copy',
            '@media (width < 921px)': { gap: '4' },
            '& a': {
              marginInline: '-0.5',
              paddingInline: '0.5',
              paddingBlock: '2.5',
              transitionDuration: 'normal',
              transitionProperty:
                'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke',
              transitionTimingFunction: 'default',
            },
            '& a:hover': { color: 'foreground' },
            _lowSpecificity: { '& svg': { boxSize: '[1.29rem]' } },
            _mobile: {
              gap: '[.38rem]',
              justifyContent: 'center',
              marginTop: '[1.08rem]',
              '& a': {
                display: 'grid',
                minWidth: '10',
                minHeight: '11',
                paddingInline: '0.75',
                paddingBlock: '3',
                placeItems: 'center',
              },
            },
            _shortPhone: { marginTop: '[.55rem]' },
            _shortScreen: { marginTop: '[.45rem]' },
            _phoneLandscape: {
              gap: '[.4rem]',
              justifyContent: 'flex-start',
              '& a': { display: 'grid', minWidth: '[2.375rem]', minHeight: '10', padding: '0', placeItems: 'center' },
            },
          })}
        >
          <ExternalLink href={SITE.socials.github} aria-label='GitHub'>
            <SiGithub aria-hidden='true' />
          </ExternalLink>
          <ExternalLink href={SITE.socials.twitter} aria-label='X'>
            <SiX aria-hidden='true' className={css({ width: '[1.09rem]' })} />
          </ExternalLink>
          <a href={`mailto:${SITE.email}`} aria-label={m.account_email()}>
            <MailIcon aria-hidden='true' />
          </a>
        </div>
      </div>
      <Instrument
        projects={projects}
        preview={preview}
        open={(project) => {
          void navigate(previewOptions('/', project.slug, false))
        }}
      />
    </section>
  )
}
