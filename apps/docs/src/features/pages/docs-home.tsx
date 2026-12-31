import { cn } from '@nelsonlaidev/ui/cn'
import { buttonVariants } from '@nelsonlaidev/ui/components/button-styles'
import { Link } from '@tanstack/react-router'
import { ArrowDownIcon, ArrowRightIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'

import AvatarPreview from '@/components/mdx/examples/avatar/preview'
import ScrollAreaPreview from '@/components/mdx/examples/scroll-area/preview'
import SliderPreview from '@/components/mdx/examples/slider/preview'
import SpinnerButton from '@/components/mdx/examples/spinner/button'
import VerticalTabs from '@/components/mdx/examples/tabs/vertical'
import TooltipPreview from '@/components/mdx/examples/tooltip/preview'
import { SITE } from '@/lib/site'

import { ButtonPlayground } from './button-playground'
import { useDocSections } from './use-doc-sections'

const samples: Record<string, React.ComponentType> = {
  Essentials: AvatarPreview,
  Forms: SliderPreview,
  Overlays: TooltipPreview,
  Feedback: SpinnerButton,
  Data: ScrollAreaPreview,
  Navigation: VerticalTabs,
}

type DocsHomeProps = {
  children: React.ReactNode
}

export function DocsHome(props: DocsHomeProps) {
  const { children } = props

  const sections = useDocSections().filter(({ items }) => items[0]?.path.startsWith('/components/'))
  const [year] = useState(() => new Date().getUTCFullYear())

  return (
    <main id='content' className='mx-auto w-[90%] max-w-7xl'>
      <section className='grid items-center gap-10 py-12 sm:py-16 md:grid-cols-[1fr_1.12fr] md:gap-8 xl:py-20'>
        <div className='md:pb-8'>
          <h1 className='text-[clamp(4.5rem,22vw,6rem)] leading-none font-heading tracking-display md:text-[min(10vw,9rem)]'>
            Detent
            <span aria-hidden='true' className='text-signal'>
              .
            </span>
          </h1>
          <p className='prose mt-5 max-w-[23em] text-lg leading-copy tracking-interface text-balance text-copy lg:text-[1.35rem]'>
            The React components behind <a href='https://nelsonlai.dev/'>nelsonlai.dev</a>.{' '}
            <span className='xl:block'>Built with Base UI and Tailwind CSS.</span>
          </p>
          <div className='mt-8 flex flex-wrap gap-3'>
            <Link
              to='/$'
              params={{ _splat: 'installation' }}
              className={cn(buttonVariants({ size: 'lg' }), 'max-lg:px-3')}
            >
              Get started <ArrowRightIcon aria-hidden='true' />
            </Link>
            <a href='#components' className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'max-lg:px-3')}>
              Components <ArrowDownIcon aria-hidden='true' />
            </a>
          </div>
        </div>
        <figure className='relative isolate mx-auto w-full max-w-154'>
          <div
            aria-hidden='true'
            className='absolute inset-x-0 -inset-y-8 -z-10 bg-canvas mask-[radial-gradient(ellipse,black_42%,transparent_74%)] bg-size-[16px_16px] bg-center'
          />
          <PlusIcon
            aria-hidden='true'
            className='absolute top-0 left-0 size-4 text-muted-foreground'
            strokeWidth={1.25}
          />
          <PlusIcon
            aria-hidden='true'
            className='absolute top-0 right-0 size-4 text-muted-foreground'
            strokeWidth={1.25}
          />
          <PlusIcon
            aria-hidden='true'
            className='absolute bottom-0 left-0 size-4 text-muted-foreground'
            strokeWidth={1.25}
          />
          <PlusIcon
            aria-hidden='true'
            className='absolute right-0 bottom-0 size-4 text-muted-foreground'
            strokeWidth={1.25}
          />
          <ButtonPlayground />
          <figcaption className='mt-3 text-center text-sm tracking-control text-copy'>
            Turn the dial to restyle the button.
          </figcaption>
        </figure>
      </section>

      <section id='components' aria-labelledby='components-title' className='border-t py-12 sm:py-16'>
        <div className='mb-8 flex flex-wrap items-center justify-between gap-4'>
          <h2
            id='components-title'
            className='text-[clamp(1.85rem,8.5vw,2.25rem)] font-heading tracking-display sm:text-5xl'
          >
            Components{' '}
            <span className='align-top font-mono text-sm font-normal tracking-normal text-copy'>
              {sections.reduce((count, section) => count + section.items.length, 0)}
            </span>
          </h2>
          <Link
            to='/$'
            params={{ _splat: 'foundations' }}
            className='flex items-center gap-1 text-sm font-medium hover:text-signal-ink sm:gap-2 sm:text-control'
          >
            Foundations <ArrowRightIcon aria-hidden='true' className='size-4' />
          </Link>
        </div>
        <div className='grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3'>
          {sections.map(({ title, icon, items }) => {
            const Sample = samples[title]

            return (
              <section key={title} aria-label={title} className='min-w-0'>
                {Sample && (
                  <div className='flex min-h-44 items-center justify-center rounded-panel bg-surface px-6 py-5 *:data-[slot=scroll-area]:h-32 sm:px-8'>
                    <Sample />
                  </div>
                )}
                <h3 className='mt-5 mb-2 flex items-center gap-2.5 text-xl font-heading tracking-subheading'>
                  <span aria-hidden='true' className='text-copy [&_svg]:size-5 [&_svg]:stroke-[1.7]'>
                    {icon}
                  </span>
                  {title}
                </h3>
                <ul className='grid grid-cols-2 gap-x-3'>
                  {items.map((page) => (
                    <li key={page.path}>
                      <Link
                        to='/$'
                        params={{ _splat: page.splat }}
                        className='flex min-h-11 items-center text-control tracking-control text-copy hover:text-signal-ink sm:min-h-10'
                      >
                        {page.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </section>

      <article className='grid items-start gap-6 border-t py-12 sm:py-16 lg:grid-cols-[1fr_2.1fr] lg:gap-12'>
        <div>
          <h2 className='text-[clamp(1.85rem,8.5vw,2.25rem)] font-heading tracking-display sm:text-5xl'>
            Build a metronome
          </h2>
          <p className='prose mt-4 max-w-md leading-copy tracking-control text-pretty text-copy'>
            Press Start to follow the beat in silence. Open Code to see how a{' '}
            <Link to='/$' params={{ _splat: 'components/slider' }}>
              slider
            </Link>
            , a{' '}
            <Link to='/$' params={{ _splat: 'components/switch' }}>
              switch
            </Link>
            , and a few{' '}
            <Link to='/$' params={{ _splat: 'components/button' }}>
              buttons
            </Link>{' '}
            work together.
          </p>
        </div>
        <div className='min-w-0 [&>div]:my-0'>{children}</div>
      </article>
      <footer className='border-t py-8 text-sm text-copy'>{`© ${year} ${SITE.author}`}</footer>
    </main>
  )
}
