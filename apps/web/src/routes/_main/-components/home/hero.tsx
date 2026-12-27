import type { ProjectSummary } from '@/features/projects/types'

import { SiGithub, SiX } from '@icons-pack/react-simple-icons'
import { cn } from '@nelsonlaidev/ui/cn'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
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
      className={cn(
        'grid min-h-[clamp(520px,44.7vw,662px)] grid-cols-[46%_54%] items-center pt-[clamp(2.6rem,4.1vw,5rem)] pb-[clamp(3rem,4.55vw,5.5rem)]',
        'max-[1101px]:min-h-122.5 max-[1101px]:grid-cols-[47%_53%] max-[921px]:min-h-115',
        'max-[801px]:grid-cols-1 max-[801px]:gap-8 max-[801px]:pt-[3.2rem] max-[801px]:pb-[2.8rem]',
        'max-[541px]:gap-[1.65rem] max-[541px]:pt-[2.7rem] max-[541px]:pb-[2.3rem]',
        'short-phone:gap-[1.05rem] short-phone:pt-[1.65rem] short-phone:pb-8',
        'short-screen:min-h-0 short-screen:pt-[1.4rem] short-screen:pb-[1.65rem] short-screen:max-[541px]:gap-[1.05rem]',
        'phone-landscape:grid-cols-[minmax(0,47fr)_minmax(0,53fr)] phone-landscape:gap-4',
      )}
    >
      <div className='relative z-1 min-w-0 pb-[.1rem] max-[801px]:text-center phone-landscape:text-start'>
        <h1
          id='home-title'
          lang='en'
          className={cn(
            'ml-[-0.056em] text-[clamp(4.4rem,7.44vw,6.75rem)] leading-display font-heading tracking-display whitespace-nowrap',
            'max-[921px]:text-[7.72vw] max-[801px]:text-[clamp(3.1rem,13.7vw,5.5rem)] phone-landscape:text-[7.15vw]',
          )}
        >
          {SITE.author}
          <span className='ml-[.063em] inline-block size-[.117em] rounded-[20%] bg-orange' />
        </h1>
        <p
          className={cn(
            'mt-[1.4rem] mb-[2.04rem] max-w-[min(94%,22.8em)] text-[clamp(1.12rem,1.53vw,1.39rem)] leading-copy tracking-[-.019em] text-balance text-copy',
            'max-[1101px]:max-w-[94%] max-[921px]:text-[1.085rem]',
            'max-[801px]:mx-auto max-[801px]:mt-[1.15rem] max-[801px]:mb-[1.6rem] max-[801px]:max-w-[25em] max-[801px]:text-[1.1rem]',
            'max-[561px]:max-w-[23em] max-[561px]:text-[1.04rem]/[1.56]',
            'short-phone:mt-[.95rem] short-phone:mb-[1.15rem] short-phone:text-base/[1.48]',
            'short-screen:mx-auto short-screen:mt-[.8rem] short-screen:mb-4 short-screen:text-base/compact',
            'phone-landscape:mx-0 phone-landscape:max-w-[32ch]',
          )}
        >
          {m.metadata_site_description()}
        </p>
        <div
          className={cn(
            'flex flex-wrap items-center gap-[.82rem] max-[921px]:gap-2.5 max-[801px]:justify-center',
            'max-[366px]:gap-2 max-[366px]:[&>a]:px-2.5',
            'phone-landscape:justify-start phone-landscape:gap-[.4rem] phone-landscape:[&>a]:min-h-11',
            'phone-landscape:[&>a]:gap-[.4rem] phone-landscape:[&>a]:px-[clamp(8px,2.4vw-7px,14px)] phone-landscape:[&>a]:text-[.86rem]',
          )}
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
          className={cn(
            'mt-[1.74rem] flex items-center gap-5 text-copy max-[921px]:gap-4',
            '[&_a]:-mx-0.5 [&_a]:px-0.5 [&_a]:py-2.5 [&_a]:transition-colors [&_a:hover]:text-foreground [&_svg]:size-[1.29rem]',
            'max-[801px]:mt-[1.08rem] max-[801px]:justify-center max-[801px]:gap-[.38rem]',
            'max-[801px]:[&_a]:grid max-[801px]:[&_a]:min-h-11 max-[801px]:[&_a]:min-w-10 max-[801px]:[&_a]:place-items-center max-[801px]:[&_a]:px-0.75 max-[801px]:[&_a]:py-3',
            'short-phone:mt-[.55rem] short-screen:mt-[.45rem]',
            'phone-landscape:justify-start phone-landscape:gap-[.4rem] phone-landscape:[&_a]:grid phone-landscape:[&_a]:place-items-center',
            'phone-landscape:[&_a]:min-h-10 phone-landscape:[&_a]:min-w-9.5 phone-landscape:[&_a]:p-0',
          )}
        >
          <ExternalLink href={SITE.socials.github} aria-label='GitHub'>
            <SiGithub aria-hidden='true' />
          </ExternalLink>
          <ExternalLink href={SITE.socials.twitter} aria-label='X'>
            <SiX aria-hidden='true' className='w-[1.09rem]!' />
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
