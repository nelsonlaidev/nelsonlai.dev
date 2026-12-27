import { ParaglideMessage } from '@inlang/paraglide-js-react'
import { cn } from '@nelsonlaidev/ui/cn'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { MailIcon, MessageSquareIcon } from 'lucide-react'

import { actionStyle, primaryActionStyle } from '@/components/action-styles'
import { Mdx } from '@/components/mdx'
import { getEquipment } from '@/features/pages/equipment'
import { infoHeading, infoSection } from '@/features/pages/info-layout'
import { getPage } from '@/features/pages/pages.functions'
import { pageWidth } from '@/features/projects/catalog'
import { createJsonLdAboutPage } from '@/lib/json-ld'
import { createSeoHead } from '@/lib/seo'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

import { AboutAlbum } from './-components/about/album'

const aboutComponents = { h2: () => null } as const

export const Route = createFileRoute('/_main/about')({
  loader: async () => {
    const locale = getLocale()
    const page = await getPage({ data: { slug: 'about', locale } })

    if (!page) throw notFound()

    return { page, locale }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}

    const { page, locale } = loaderData
    const pathname = '/about'

    return createSeoHead({
      title: page.title,
      description: page.description,
      pathname,
      locale,
      jsonLd: createJsonLdAboutPage({
        title: page.title,
        description: page.description,
        pathname,
        locale,
      }),
    })
  },
  component: RouteComponent,
})

function RouteComponent() {
  const { page } = Route.useLoaderData()

  const equipment = getEquipment()
  const name = (id: string) => equipment.find((item) => item.id === id)?.name
  const section = cn(
    infoSection,
    'grid grid-cols-[38%_1fr] py-[clamp(2.8rem,5.2vw,4.6rem)] max-[1001px]:grid-cols-[33%_1fr] max-[801px]:block',
  )
  const line = 'flex items-baseline gap-[2em] not-first:mt-4 not-first:border-t not-first:pt-4 max-[801px]:gap-[1.15em]'

  return (
    <div className={pageWidth}>
      <AboutAlbum />

      <div
        className={cn(
          '[&_a:not(.inline-flex)]:text-foreground [&_a:not(.inline-flex)]:underline [&_a:not(.inline-flex)]:decoration-edge [&_a:not(.inline-flex)]:underline-offset-4',
          '[&_a:not(.inline-flex):hover]:decoration-orange',
          'max-[801px]:[&_h2]:mb-[1.3rem] [&_section>div]:max-w-[39em]',
          '[&_section>div]:text-[clamp(1.09rem,1.38vw,1.23rem)] [&_section>div]:leading-[1.7]',
          '[&_section>div]:tracking-[-.015em] [&_section>div]:text-copy max-[801px]:[&_section>div]:text-[1.06rem]',
        )}
      >
        <section className={section}>
          <h2 className={infoHeading}>{page.toc[0]?.title}</h2>
          <Mdx unstyled code={page.code} className='[&_p+p]:mt-[1.3em]' components={aboutComponents} />
        </section>
        <section className={section}>
          <h2 className={infoHeading}>{m.about_album_experience()}</h2>
          <div>
            <ol className='[&_time]:font-mono [&_time]:text-[.91rem]/[1.6] [&_time]:text-muted-foreground'>
              <li className={line}>
                <time>2026</time>
                <Link to='/projects/$slug' params={{ slug: 'uprest' }}>
                  {m.about_album_jobs_0()}
                </Link>
              </li>
              <li className={line}>
                <time>2025</time>
                <Link to='/projects/$slug' params={{ slug: 'scoutly' }}>
                  {m.about_album_jobs_1()}
                </Link>
              </li>
              <li className={line}>
                <time>2022</time>
                <Link to='/blog'>{m.about_album_jobs_2()}</Link>
              </li>
              <li className={line}>
                <time>2020</time>
                {m.about_album_jobs_3()}
              </li>
            </ol>
          </div>
        </section>

        <section className={section}>
          <h2 className={infoHeading}>{m.about_album_beyond()}</h2>
          <div>
            <p>
              <ParaglideMessage
                message={m.about_album_free}
                markup={{ dashboard: ({ children }) => <Link to='/dashboard'>{children}</Link> }}
              />
            </p>
          </div>
        </section>

        <section className={section}>
          <h2 className={infoHeading}>{m.about_album_setup()}</h2>
          <div>
            <dl className='mb-6 [&_dd]:font-mono [&_dd]:text-[.91rem]/[1.6] [&_dd]:text-muted-foreground [&_div]:flex-wrap [&_div]:justify-between [&_div]:gap-2 [&_dt]:font-[520] [&_dt]:text-foreground'>
              <div className={line}>
                <dt>{name('gear-laptop')}</dt>
                <dd>M4 Max · 36 GB</dd>
              </div>
              <div className={line}>
                <dt>{name('gear-keyboard')}</dt>
                <dd>{name('gear-mouse')}</dd>
              </div>
              <div className={line}>
                <dt>VS Code</dt>
                <dd>{name('item-theme')}</dd>
              </div>
            </dl>
            <Link to='/uses'>{m.about_album_tools()}</Link>
          </div>
        </section>

        <section className={section}>
          <h2 className={infoHeading}>{m.about_album_contact()}</h2>
          <div>
            <p>{m.about_album_hello()}</p>
            <div className='mt-[1.3em] flex flex-wrap items-center gap-[.82rem] max-[921px]:gap-2.5 max-[801px]:justify-center'>
              <a href={`mailto:${SITE.email}`} className={primaryActionStyle}>
                <MailIcon aria-hidden='true' size={18} />
                {SITE.email}
              </a>
              <Link to='/guestbook' className={actionStyle}>
                <MessageSquareIcon aria-hidden='true' size={18} />
                {m.home_site_guestbook()}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
