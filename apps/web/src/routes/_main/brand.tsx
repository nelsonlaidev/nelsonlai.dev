import type { Locale } from '@/paraglide/runtime'

import { Logo } from '@detent/ui/components/logo'
import { ResponsiveSelect } from '@detent/ui/components/select'
import { css, cx } from '@detent/ui/css'
import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, ExternalLinkIcon } from 'lucide-react'

import { primaryActionStyle } from '@/components/action-styles'
import { ENV } from '@/env'
import { sharePages } from '@/features/og/pages'
import { infoHeading, infoPage } from '@/features/pages/info-layout'
import { getPageMetadata } from '@/features/pages/pages.functions'
import { postIndexOptions } from '@/features/posts/post-index'
import { projectIndexOptions } from '@/features/projects/project-index'
import { createJsonLdWebPage } from '@/lib/json-ld'
import { LOCALE_LABELS } from '@/lib/locales'
import { getOgImagePath } from '@/lib/og'
import { createSeoHead, socialTitle } from '@/lib/seo'
import { m } from '@/paraglide/messages'
import { getLocale, isLocale, locales, localizeHref } from '@/paraglide/runtime'

type Selection = { page?: string; locale?: Locale; platform?: string }

export const Route = createFileRoute('/_main/brand')({
  validateSearch: (search): Selection => ({
    // TanStack Router decodes unquoted numeric search values as numbers.
    page: typeof search.page === 'string' || search.page === 404 || search.page === 500 ? String(search.page) : 'home',
    locale: isLocale(search.locale) ? search.locale : getLocale(),
    platform:
      typeof search.platform === 'string' && ['x', 'linkedin', 'discord'].includes(search.platform)
        ? search.platform
        : 'image',
  }),
  loaderDeps: ({ search }) => ({ locale: search.locale ?? getLocale() }),
  loader: async ({ context, deps }) => {
    const { locale } = deps
    const [metadata, projects, posts] = await Promise.all([
      getPageMetadata({ data: { locale } }),
      context.queryClient.query(projectIndexOptions(locale)),
      context.queryClient.query(postIndexOptions(locale)),
    ])
    return { projects, posts, locale, metadata }
  },
  head: () => {
    const page = {
      title: m.nav_brand(),
      description: m.brand_description(),
      pathname: '/brand',
      locale: getLocale(),
    } as const
    return createSeoHead({ ...page, jsonLd: createJsonLdWebPage(page) })
  },
  component: BrandPage,
})

function BrandPage() {
  const { projects, posts, locale, metadata } = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { platform } = search
  const mainPages = sharePages(locale).map((item) => {
    const page = metadata.find(({ slug }) => slug === item.id)
    let ogVersion: string | undefined
    if (item.id === 'blog') ogVersion = posts[0]?.ogVersion
    if (item.id === 'privacy' || item.id === 'terms') ogVersion = page?.ogVersion
    return {
      ...item,
      ogVersion,
      description:
        item.id === 'home' ? m.metadata_site_description({}, { locale }) : (page?.description ?? item.description),
      socialTitle: socialTitle(item.id === 'home' ? null : (page?.title ?? item.title)),
    }
  })
  const pages = [
    ...mainPages,
    ...projects.map(({ slug, title, description, ogVersion }) => ({
      ogVersion,
      socialTitle: socialTitle(title),
      id: `project-${slug}`,
      path: `/projects/${slug}`,
      title,
      description,
    })),
    ...posts.map(({ slug, title, description, ogVersion }) => ({
      ogVersion,
      socialTitle: socialTitle(title),
      id: `article-${slug}`,
      path: `/blog/${slug}`,
      title,
      description,
    })),
  ]
  const index = Math.max(
    0,
    pages.findIndex((item) => item.id === search.page),
  )
  const current = pages[index]
  if (!current) return null
  const { id, path, socialTitle: previewTitle, description, ogVersion } = current
  const url = getOgImagePath(path, locale, 'webp', ogVersion)
  const image = <img src={url} width={1200} height={630} alt={previewTitle} className={css({ width: 'full' })} />

  function change(part: Selection) {
    void navigate({ search: { ...search, ...part }, replace: true, resetScroll: false })
  }

  return (
    <div
      className={cx(
        infoPage,
        css({
          paddingBottom: '24',
          '@media (width < 901px)': {
            paddingBottom: '[4.5rem]',
            paddingTop: '[2.4rem]',
            '&&': { width: '[min(90%, 690px)]' },
          },
        }),
      )}
    >
      <div
        className={css({
          display: 'flex',
          gap: '3',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 'var(--page-gap)',
          '@media (width < 901px)': { marginBottom: '6' },
          '@media (width < 481px)': { gap: '2' },
        })}
      >
        <h1
          className={css({
            marginLeft: '[-.056em]',
            textWrap: 'balance',
            fontSize: '[clamp(3rem, 5.25vw, 4.9rem)]',
            fontWeight: 'heading',
            letterSpacing: 'display',
            lineHeight: 'display',
            '@media (width < 641px)': { fontSize: '[clamp(1.75rem, 7.6vw, 3rem)]', lineHeight: '[1.1]' },
            '@media (width < 481px)': { '&:lang(ja)': { fontSize: '[clamp(1.23rem, 5.97vw, 1.77rem)]' } },
          })}
        >
          {m.brand_title()}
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
        <div className={css({ display: 'flex', gap: '1.75', '@media (width < 641px)': { gap: '1' } })}>
          {[-1, 1].map((step) => (
            <button
              key={step}
              className={css({
                display: 'grid',
                borderRadius: '[10px]',
                borderWidth: '1px',
                boxSize: '[2.625rem]',
                backgroundColor: 'panel',
                placeItems: 'center',
                _hover: { backgroundColor: 'muted' },
                _active: { translate: '[0 1px]' },
                '@media (width < 641px)': { width: '10' },
                '& svg': { boxSize: '5' },
              })}
              type='button'
              aria-label={step < 0 ? m.brand_previous() : m.brand_next()}
              onClick={() => {
                change({ page: pages[(index + step + pages.length) % pages.length]?.id })
              }}
            >
              {step < 0 ? <ChevronLeftIcon aria-hidden='true' /> : <ChevronRightIcon aria-hidden='true' />}
            </button>
          ))}
        </div>
      </div>
      <div
        className={css({
          display: 'grid',
          gap: '[clamp(32px, 4vw, 68px)]',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(320px, 30%)',
          '@media (width < 901px)': { gap: '5.5', gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
          '@media (width >= 901px)': {
            '@media (width < 1101px)': { gap: '[1.625rem]', gridTemplateColumns: 'minmax(0, 1fr) minmax(285px, 32%)' },
          },
        })}
      >
        <figure className={css({ minWidth: '0' })}>
          <div
            lang={locale}
            className={css(
              {
                display: 'flex',
                position: 'relative',
                alignItems: 'center',
                flexDirection: 'column',
                justifyContent: 'center',
                aspectRatio: '[1200/630]',
                borderRadius: '2xl',
                backgroundColor: 'muted',
                boxShadow: '[0 1px 4px var(--rim)]',
                overflow: 'hidden',
                isolation: 'isolate',
                _after: {
                  inset: '0',
                  position: 'absolute',
                  borderColor: 'var(--rim)',
                  borderRadius: 'inherit',
                  borderWidth: '1px',
                  content: '""',
                  pointerEvents: 'none',
                },
                '@media (width < 641px)': { borderRadius: '[10px]' },
              },
              platform !== 'image' && {
                containerType: 'inline-size',
                backgroundPosition: 'center',
                backgroundImage: '[radial-gradient({colors.border} 1px, transparent 1.2px)]',
                backgroundSize: '14px 14px',
                '& > div': {
                  position: 'relative',
                  fontSize: '[2.2cqw]',
                  lineHeight: '[1.35]',
                  boxShadow: '[0 1cqw 3cqw #0001, 0 0 0 1px var(--rim)]',
                  overflow: 'hidden',
                },
                '& small': {
                  display: 'block',
                  fontWeight: 'normal',
                  letterSpacing: 'label',
                  lineHeight: 'body',
                },
                '& strong': { display: 'block', fontWeight: '[580]' },
              },
            )}
          >
            {platform === 'image' && image}
            {platform === 'x' && (
              <>
                <div className={css({ borderRadius: '[2cqw]', width: '[75%]' })}>
                  {image}
                  <span
                    className={css({
                      position: 'absolute',
                      bottom: '[1.3cqw]',
                      left: '[1.3cqw]',
                      borderRadius: '[.5cqw]',
                      maxWidth: '[92%]',
                      paddingInline: '[.8cqw]',
                      paddingBlock: '[.45cqw]',
                      color: 'white',
                      fontSize: '[1.9cqw]',
                      truncate: true,
                      backgroundColor: 'black/80',
                    })}
                  >
                    {previewTitle}
                  </span>
                </div>
                <small
                  className={css({
                    width: '[75%]',
                    marginTop: '[.8cqw]',
                    color: 'muted-foreground',
                    fontSize: '[1.75cqw]',
                  })}
                >
                  {new URL(ENV.SITE_URL).host}
                </small>
              </>
            )}
            {platform === 'linkedin' && (
              <div className={css({ width: '[68%]', backgroundColor: 'panel' })}>
                {image}
                <div className={css({ paddingInline: '[2cqw]', paddingBlock: '[1.4cqw]' })}>
                  <strong>{previewTitle}</strong>
                  <small className={css({ color: 'muted-foreground', fontSize: '[1.75cqw]' })}>
                    {new URL(ENV.SITE_URL).host}
                  </small>
                </div>
              </div>
            )}
            {platform === 'discord' && (
              <div
                className={css({
                  borderColor: 'var(--orange)',
                  borderLeftWidth: '.65cqw',
                  borderRadius: '[1cqw]',
                  width: '[56%]',
                  paddingInline: '[2.4cqw]',
                  paddingBlock: '[1.8cqw]',
                  color: 'discord.text',
                  backgroundColor: 'discord.background',
                  '& img': { borderRadius: '[1cqw]' },
                })}
              >
                <small className={css({ color: 'discord.host', fontSize: '[1.5cqw]' })}>
                  {new URL(ENV.SITE_URL).host}
                </small>
                <strong className={css({ marginBlock: '[.6cqw]', color: 'discord.link', fontSize: '[1.95cqw]' })}>
                  {previewTitle}
                </strong>
                <p className={css({ marginBottom: '[1.5cqw]', fontSize: '[1.65cqw]', lineHeight: '[1.35]' })}>
                  {description}
                </p>
                {image}
              </div>
            )}
          </div>
          <figcaption
            className={css({
              display: 'flex',
              gap: '3',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '[.95rem]',
              color: 'muted-foreground',
              fontFamily: 'mono',
              fontSize: '[.84rem]',
              letterSpacing: 'label',
              lineHeight: 'normal',
              '@media (width < 641px)': { marginTop: '3' },
            })}
          >
            <small
              className={css({
                color: 'muted-foreground',
                fontFamily: 'mono',
                fontSize: '[.8rem]',
                letterSpacing: 'label',
                lineHeight: 'control',
                order: 9999,
                '@media (width < 641px)': { fontSize: '[.69rem]' },
              })}
            >
              1200 × 630 px
            </small>
            {id !== '500' && (
              <a
                target='_blank'
                rel='noopener'
                className={css({
                  display: 'flex',
                  gap: '1.5',
                  alignItems: 'center',
                  fontSize: '[.92rem]',
                  fontWeight: 'emphasis',
                  textUnderlineOffset: '4px',
                  _hover: { textDecorationLine: 'underline' },
                  '@media (width < 641px)': { minHeight: '11', marginBlock: '-2' },
                })}
                href={localizeHref(path, { locale })}
              >
                {m.brand_open()}
                <ExternalLinkIcon aria-hidden='true' className={css({ boxSize: '4' })} />
              </a>
            )}
          </figcaption>
        </figure>
        <div
          className={css({
            display: 'flex',
            gap: '[1.38rem]',
            flexDirection: 'column',
            minWidth: '0',
            fontSize: '[.92rem]',
            fontWeight: '[535]',
            '@media (width < 901px)': { display: 'grid', gap: '4.5', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
            '@media (width < 641px)': { gap: '3.5', gridTemplateColumns: 'repeat(1, minmax(0, 1fr))' },
            '@media (width >= 901px)': { '@media (width < 1101px)': { gap: '3.5' } },
          })}
        >
          <label>
            {m.brand_page()}
            <ResponsiveSelect
              containerClassName={css({
                display: 'flex',
                borderRadius: '[10px]',
                width: 'full',
                height: '12',
                marginTop: '[.52rem]',
                fontSize: '[.96rem]',
                lineHeight: 'body',
                _hover: { borderColor: 'muted-foreground' },
                '@media (width < 641px)': { height: '11', marginTop: '1.5' },
              })}
              className={css({ paddingLeft: '3.5', fontWeight: 'book', letterSpacing: 'label' })}
              aria-label={m.brand_page()}
              value={id}
              options={[
                ...mainPages.map((item) => ({ value: item.id, label: item.title })),
                ...projects.map(({ slug, title }) => ({
                  value: `project-${slug}`,
                  label: title,
                  group: m.nav_projects(),
                })),
                ...posts.map(({ slug, title }) => ({ value: `article-${slug}`, label: title, group: m.nav_blog() })),
              ]}
              onValueChange={(page) => {
                change({ page })
              }}
            />
          </label>
          <label>
            {m.brand_language()}
            <ResponsiveSelect
              containerClassName={css({
                display: 'flex',
                borderRadius: '[10px]',
                width: 'full',
                height: '12',
                marginTop: '[.52rem]',
                fontSize: '[.96rem]',
                lineHeight: 'body',
                _hover: { borderColor: 'muted-foreground' },
                '@media (width < 641px)': { height: '11', marginTop: '1.5' },
              })}
              className={css({ paddingLeft: '3.5', fontWeight: 'book', letterSpacing: 'label' })}
              aria-label={m.brand_language()}
              value={locale}
              options={locales.map((value) => ({ value, label: LOCALE_LABELS[value], lang: value }))}
              onValueChange={(value) => {
                if (isLocale(value)) change({ locale: value })
              }}
            />
          </label>
          <fieldset>
            <legend>{m.brand_platform()}</legend>
            <div
              className={css({
                display: 'flex',
                gap: '0.5',
                borderRadius: '[11px]',
                marginTop: '[.52rem]',
                padding: '1',
                backgroundColor: 'muted',
                '@media (width < 641px)': { marginTop: '1.5' },
              })}
            >
              {['image', 'x', 'linkedin', 'discord'].map((key, i) => (
                <button
                  type='button'
                  key={key}
                  aria-pressed={platform === key}
                  className={css({
                    flex: '[1 0 auto]',
                    borderRadius: 'lg',
                    height: '[2.375rem]',
                    paddingInline: '1.75',
                    color: 'copy',
                    fontSize: 'sm',
                    fontWeight: 'emphasis',
                    letterSpacing: 'label',
                    lineHeight: 'normal',
                    _hover: { color: 'foreground' },
                    _pressed: {
                      color: 'foreground',
                      backgroundColor: 'panel',
                      boxShadow: '[0 1px 3px #0002, 0 0 0 1px var(--rim)]',
                    },
                  })}
                  onClick={() => {
                    change({ platform: key })
                  }}
                >
                  {[m.brand_image(), 'X', 'LinkedIn', 'Discord'][i]}
                </button>
              ))}
            </div>
          </fieldset>
          <a
            href={getOgImagePath(path, locale, 'jpg', ogVersion)}
            download={`nelson-lai-${id}-${locale}.jpg`}
            className={cx(
              primaryActionStyle,
              css({
                borderRadius: '[11px]',
                marginTop: '[.36rem]',
                '@media (width < 901px)': { alignSelf: 'flex-end', height: '12' },
              }),
            )}
          >
            <DownloadIcon aria-hidden='true' />
            {m.brand_download()}
          </a>
        </div>
      </div>
      <div
        className={css({
          display: 'flex',
          gap: '3',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTopWidth: '1px',
          marginBottom: '[1.6rem]',
          marginTop: '[clamp(40px, 4.2vw, 64px)]',
          paddingTop: '[2.6rem]',
          flexWrap: 'wrap',
          '@media (width < 641px)': { marginBottom: '[1.1rem]', paddingTop: '8' },
        })}
      >
        <h2
          className={cx(
            infoHeading,
            css({
              marginRight: 'auto',
              '@media (width < 641px)': { fontSize: '[1.5rem]' },
              '@media (width < 481px)': { width: 'full' },
            }),
          )}
        >
          {m.common_assets()}
        </h2>
        <Link
          to='/design'
          className={css({
            display: 'flex',
            gap: '1.5',
            alignItems: 'center',
            fontSize: '[.92rem]',
            fontWeight: 'emphasis',
            textUnderlineOffset: '4px',
            _hover: { textDecorationLine: 'underline' },
            '@media (width < 641px)': { minHeight: '11', marginBlock: '-2' },
          })}
        >
          {m.nav_design()} <ExternalLinkIcon aria-hidden='true' className={css({ boxSize: '4' })} />
        </Link>
      </div>
      <div
        className={css({
          display: 'grid',
          gap: '[1.6rem]',
          '@media (width < 641px)': { gap: '6' },
          '@media (width >= 641px)': { '@media (width < 1101px)': { gap: '4' } },
          '@media (width >= 901px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
        })}
      >
        {[
          [m.brand_logo(), '/mark.svg'],
          [m.brand_favicon(), '/favicon.svg', '/favicon.ico'],
          [m.brand_app(), '/apple-touch-icon.png'],
        ].map(([label, ...files], i) => (
          <div key={label}>
            <div
              className={css(
                {
                  display: 'flex',
                  position: 'relative',
                  gap: '8',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 'panel',
                  height: '[clamp(154px, 14vw, 195px)]',
                  _after: {
                    inset: '0',
                    position: 'absolute',
                    borderColor: 'var(--rim)',
                    borderRadius: 'inherit',
                    borderWidth: '1px',
                    content: '""',
                    pointerEvents: 'none',
                  },
                  '@media (width >= 901px)': { '@media (width < 1101px)': { gap: '[1.2rem]' } },
                },
                i === 0 && { backgroundColor: 'logo.dark' },
                i === 1 && { backgroundColor: 'muted' },
                i === 2 && {
                  backgroundPosition: 'center',
                  backgroundColor: 'panel',
                  backgroundImage: '[radial-gradient({colors.border} 1px, transparent 1.2px)]',
                  backgroundSize: '13px 13px',
                },
              )}
            >
              {i === 0 && (
                <Logo aria-hidden='true' variant='dark' className={css({ width: '[6.625rem]', height: 'auto' })} />
              )}
              {i === 1 &&
                [16, 32, 64].map((size) => (
                  <span
                    className={css({ display: 'grid', gap: '3', gridTemplateRows: '64px 18px', placeItems: 'center' })}
                    key={size}
                  >
                    <img src={files[0]} width={size} height={size} alt='' />
                    <small
                      className={css({
                        color: 'copy',
                        fontFamily: 'mono',
                        fontSize: '[.72rem]',
                        letterSpacing: 'label',
                        lineHeight: 'control',
                      })}
                    >
                      {size}px
                    </small>
                  </span>
                ))}
              {i === 2 && (
                <img
                  src={files[0]}
                  width={86}
                  height={86}
                  alt=''
                  className={css({ borderRadius: '[22%]', boxShadow: '[0 4px 8px #0002, 0 20px 20px -14px #0005]' })}
                />
              )}
            </div>
            <div
              className={css({
                display: 'flex',
                gap: '2',
                alignItems: 'center',
                marginTop: '[.8rem]',
                fontSize: '[1.1rem]',
                fontWeight: '[550]',
                '@media (width < 1101px)': { fontSize: '[.95rem]' },
                '@media (width < 641px)': { marginTop: '2.5' },
                '@media (width < 481px)': { flexWrap: 'wrap' },
              })}
            >
              <span className={css({ marginRight: 'auto' })}>{label}</span>
              {files.map((file) => (
                <a
                  className={css({
                    display: 'flex',
                    gap: '1.25',
                    alignItems: 'center',
                    borderRadius: 'lg',
                    borderWidth: '1px',
                    padding: '2',
                    fontFamily: 'mono',
                    fontSize: '[.77rem]',
                    fontWeight: 'normal',
                    letterSpacing: 'label',
                    lineHeight: 'control',
                    _hover: { backgroundColor: 'muted' },
                    '@media (width < 641px)': { minHeight: '11' },
                  })}
                  href={file}
                  aria-label={`${label} ${file.split('.').at(-1)?.toUpperCase()}`}
                  download
                  key={file}
                >
                  <DownloadIcon aria-hidden='true' className={css({ boxSize: '4' })} />
                  {file.split('.').at(-1)?.toUpperCase()}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
