import { css, cx } from '@detent/ui/css'
import { ParaglideMessage } from '@inlang/paraglide-js-react'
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
  const section = cx(
    infoSection,
    css({
      display: 'grid',
      gridTemplateColumns: '38% 1fr',
      paddingBlock: '[clamp(2.8rem, 5.2vw, 4.6rem)]',
      '@media (width < 1001px)': { gridTemplateColumns: '33% 1fr' },
      _mobile: { display: 'block' },
    }),
  )
  const line = css({
    display: 'flex',
    gap: '[2em]',
    alignItems: 'baseline',
    '&:not(:first-child)': { borderTopWidth: '1px', marginTop: '4', paddingTop: '4' },
    _mobile: { gap: '[1.15em]' },
  })

  return (
    <div className={pageWidth}>
      <AboutAlbum />

      <div
        className={css({
          '& a:not(.studio-action)': {
            color: 'foreground',
            textDecorationColor: 'var(--edge)',
            textUnderlineOffset: '4px',
            textDecorationLine: 'underline',
          },
          '& a:not(.studio-action):hover': { textDecorationColor: 'var(--orange)' },
          _mobile: { '& h2': { marginBottom: '[1.3rem]' }, '& section > div': { fontSize: '[1.06rem]' } },
          '& section > div': {
            maxWidth: '[39em]',
            color: 'copy',
            fontSize: '[clamp(1.09rem, 1.38vw, 1.23rem)]',
            letterSpacing: '[-.015em]',
            lineHeight: '[1.7]',
          },
        })}
      >
        <section className={section}>
          <h2 className={infoHeading}>{page.toc[0]?.title}</h2>
          <Mdx
            unstyled
            code={page.code}
            className={css({ '& p + p': { marginTop: '[1.3em]' } })}
            components={aboutComponents}
          />
        </section>
        <section className={section}>
          <h2 className={infoHeading}>{m.about_album_experience()}</h2>
          <div>
            <ol
              className={css({
                '& time': { color: 'muted-foreground', fontFamily: 'mono', fontSize: '[.91rem]', lineHeight: '[1.6]' },
              })}
            >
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
            <dl
              className={css({
                marginBottom: '6',
                '& dd': { color: 'muted-foreground', fontFamily: 'mono', fontSize: '[.91rem]', lineHeight: '[1.6]' },
                '& div': { gap: '2', justifyContent: 'space-between', flexWrap: 'wrap' },
                '& dt': { color: 'foreground', fontWeight: '[520]' },
              })}
            >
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
            <div
              className={css({
                display: 'flex',
                gap: '[.82rem]',
                alignItems: 'center',
                marginTop: '[1.3em]',
                flexWrap: 'wrap',
                '@media (width < 921px)': { gap: '2.5' },
                _mobile: { justifyContent: 'center' },
              })}
            >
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
