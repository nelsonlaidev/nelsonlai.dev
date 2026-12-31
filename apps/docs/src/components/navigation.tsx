import type { Page } from '@/features/pages/source.server'

import { Link } from '@tanstack/react-router'
import { useAutoScroll } from 'fumadocs-ui/components/sidebar/base'
import { useRef } from 'react'

import { useDocSections } from '@/features/pages/use-doc-sections'

type NavigationProps = {
  activePath?: string
}

export function Navigation(props: NavigationProps) {
  const { activePath } = props
  const sections = useDocSections()

  return (
    <nav aria-label='Documentation' className='grid gap-7'>
      {sections.map(({ title, icon, items: pages }) => {
        return (
          <section key={title}>
            <h2 className='mb-2 flex items-center gap-2.5 text-sm font-heading tracking-interface'>
              <span aria-hidden='true' className='text-copy [&_svg]:size-4 [&_svg]:stroke-[1.7]'>
                {icon}
              </span>
              {title}
            </h2>
            <div className='ml-2 grid border-l'>
              {pages.map((page) => (
                <NavigationLink key={page.path} page={page} active={page.path === activePath} />
              ))}
            </div>
          </section>
        )
      })}
    </nav>
  )
}

type NavigationLinkProps = {
  page: Page
  active: boolean
}

function NavigationLink(props: NavigationLinkProps) {
  const { page, active } = props
  const ref = useRef<HTMLAnchorElement>(null)

  useAutoScroll(active, ref)

  return (
    <Link
      ref={ref}
      to='/$'
      params={{ _splat: page.splat }}
      activeOptions={{ exact: true }}
      className='relative flex min-h-9 items-center pl-4 text-control tracking-interface text-copy hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:before:absolute aria-[current=page]:before:-left-0.5 aria-[current=page]:before:h-5 aria-[current=page]:before:w-0.75 aria-[current=page]:before:rounded-full aria-[current=page]:before:bg-signal'
    >
      {page.title}
    </Link>
  )
}
