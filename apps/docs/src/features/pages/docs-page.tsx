import type { Page } from './source.server'

import { Link, notFound } from '@tanstack/react-router'
import MdxLink from 'fumadocs-core/link'
import { AnchorProvider, TOCItem } from 'fumadocs-core/toc'
import { ArrowLeftIcon, ArrowRightIcon, ListIcon } from 'lucide-react'
import { use } from 'react'

import { Header } from '@/components/header'
import { CodeBlock } from '@/components/mdx/code-block'
import { Navigation } from '@/components/navigation'

import { documents } from './documents'
import { PageActions } from './page-actions'

const components = { a: MdxLink, pre: CodeBlock }

type DocsPageProps = {
  page: Page
}

export function DocsPage(props: DocsPageProps) {
  const { page } = props

  const document = documents.getPage(page.file)

  if (!document) throw notFound()

  const { body: Body, toc } = use(document.load())

  const { previous, next } = page
  const isHome = page.slug === 'index'

  if (isHome) {
    return (
      <>
        <Header isHome={isHome} />
        <Body components={components} />
      </>
    )
  }

  return (
    <>
      <Header isHome={isHome} />
      <div className='mx-auto grid w-[90%] max-w-7xl grid-cols-1 items-start gap-[4vw] pt-9 md:grid-cols-[10rem_minmax(0,1fr)] md:pt-14 lg:gap-[5vw] xl:grid-cols-[12rem_minmax(0,1fr)_12rem] xl:gap-16'>
        <div className='sticky top-28 hidden max-h-[calc(100dvh-8rem)] overflow-y-auto px-1 pb-10 md:block'>
          <Navigation activePath={page.path} />
        </div>
        <main id='content' className='min-w-0 pb-20'>
          <h1 className='text-[clamp(2.7rem,5vw,4.25rem)] leading-display font-heading tracking-display text-balance'>
            {page.title}
            <span aria-hidden='true' className='text-signal'>
              .
            </span>
          </h1>
          <p className='mt-4 max-w-2xl text-lg leading-copy tracking-interface text-pretty text-copy'>
            {page.description}
          </p>
          <PageActions key={page.markdownUrl} page={page} />
          <article className='prose mt-12'>
            <Body components={components} />
          </article>
          <nav
            aria-label='Adjacent pages'
            className='mt-14 flex items-center justify-between gap-4 border-t pt-6 text-control font-medium'
          >
            {previous && (
              <Link
                to='/$'
                params={{ _splat: previous.splat }}
                className='flex items-center gap-2 hover:text-signal-ink'
              >
                <ArrowLeftIcon className='size-4' />
                {previous.title}
              </Link>
            )}
            {next && (
              <Link
                to='/$'
                params={{ _splat: next.splat }}
                className='ml-auto flex items-center gap-2 hover:text-signal-ink'
              >
                {next.title}
                <ArrowRightIcon className='size-4' />
              </Link>
            )}
          </nav>
        </main>
        <aside className='sticky top-28 hidden xl:block'>
          <h2 className='mb-3 flex items-center gap-2 text-sm font-heading'>
            <ListIcon aria-hidden='true' className='size-4' /> On this page
          </h2>
          <nav aria-label='On this page' className='grid text-sm text-copy'>
            <AnchorProvider toc={toc} single>
              {toc.map((item) => (
                <TOCItem
                  key={item.url}
                  href={item.url}
                  className='py-1.5 hover:text-foreground data-[active=true]:text-signal-ink'
                >
                  {item.title}
                </TOCItem>
              ))}
            </AnchorProvider>
          </nav>
        </aside>
      </div>
    </>
  )
}
