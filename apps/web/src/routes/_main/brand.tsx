import type { Locale } from '@/paraglide/runtime'

import { cn } from '@nelsonlaidev/ui/cn'
import { ExternalLink } from '@nelsonlaidev/ui/components/external-link'
import { Logo } from '@nelsonlaidev/ui/components/logo'
import { ResponsiveSelect } from '@nelsonlaidev/ui/components/select'
import { createFileRoute } from '@tanstack/react-router'
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, ExternalLinkIcon } from 'lucide-react'

import { primaryActionStyle } from '@/components/action-styles'
import { ENV } from '@/env'
import { sharePages } from '@/features/og/pages'
import { infoHeading, infoPage } from '@/features/pages/info-layout'
import { getPageMetadata } from '@/features/pages/pages.functions'
import { postIndexOptions } from '@/features/posts/post-index'
import { projectIndexOptions } from '@/features/projects/project-index'
import { createJsonLdWebPage } from '@/lib/json-ld'
import { LOCALE_OPTIONS } from '@/lib/locales'
import { getOgImagePath } from '@/lib/og'
import { createSeoHead, socialTitle } from '@/lib/seo'
import { SITE } from '@/lib/site'
import { m } from '@/paraglide/messages'
import { baseLocale, getLocale, isLocale, localizeHref } from '@/paraglide/runtime'

const platforms = [
  { key: 'image', label: m.brand_image },
  { key: 'x', label: 'X' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'discord', label: 'Discord' },
] as const

type Selection = { page?: string; locale?: Locale; platform?: string }

export const Route = createFileRoute('/_main/brand')({
  validateSearch: (search): Selection => ({
    // TanStack Router decodes unquoted numeric search values as numbers.
    page:
      typeof search.page === 'string' || search.page === 404 || search.page === 500 ? String(search.page) : undefined,
    locale: isLocale(search.locale) ? search.locale : undefined,
    platform: platforms.find(({ key }) => key === search.platform)?.key,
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
    return createSeoHead({ ...page, jsonLd: createJsonLdWebPage })
  },
  component: BrandPage,
})

function BrandPage() {
  const { projects, posts, locale, metadata } = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { platform = 'image' } = search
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
  const url = getOgImagePath(path, locale, ogVersion)
  const image = <img src={url} width={1200} height={630} alt={previewTitle} className='w-full' />

  function change(part: Selection) {
    void navigate({ search: { ...search, ...part }, replace: true, resetScroll: false })
  }

  return (
    <div className={cn(infoPage, 'pb-24 max-[901px]:w-[min(90%,690px)]! max-[901px]:pt-[2.4rem] max-[901px]:pb-18')}>
      <div className='mb-(--page-gap) flex items-center justify-between gap-3 max-[901px]:mb-6 max-[481px]:gap-2'>
        <h1 className='ml-[-.056em] text-[clamp(3rem,5.25vw,4.9rem)] leading-display font-heading tracking-display text-balance max-[641px]:text-[clamp(1.75rem,7.6vw,3rem)] max-[641px]:leading-[1.1] max-[481px]:[&:lang(ja)]:text-[clamp(1.23rem,5.97vw,1.77rem)]'>
          {m.brand_title()}
          <span className='ml-[.063em] inline-block size-[.117em] rounded-[20%] bg-orange' />
        </h1>
        <div className='flex gap-1.75 max-[641px]:gap-1'>
          {[-1, 1].map((step) => (
            <button
              key={step}
              className='grid size-10.5 place-items-center rounded-[10px] border bg-panel hover:bg-muted active:translate-y-px max-[641px]:w-10 [&_svg]:size-5'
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
      <div className='grid grid-cols-[minmax(0,1fr)_minmax(320px,30%)] gap-[clamp(32px,4vw,68px)] max-[901px]:grid-cols-1 max-[901px]:gap-5.5 min-[901px]:max-[1101px]:grid-cols-[minmax(0,1fr)_minmax(285px,32%)] min-[901px]:max-[1101px]:gap-6.5'>
        <figure className='min-w-0'>
          <div
            lang={locale}
            className={cn(
              'relative isolate flex aspect-1200/630 flex-col items-center justify-center overflow-hidden rounded-2xl bg-muted shadow-[0_1px_4px_var(--rim)] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-rim max-[641px]:rounded-[10px]',
              platform !== 'image' &&
                '@container bg-[radial-gradient(var(--border)_1px,transparent_1.2px)] bg-size-[14px_14px] bg-center [&_small]:block [&_small]:leading-normal [&_small]:font-normal [&_small]:tracking-label [&_strong]:block [&_strong]:font-[580] [&>div]:relative [&>div]:overflow-hidden [&>div]:text-[2.2cqw]/[1.35] [&>div]:shadow-[0_1cqw_3cqw_#0001,0_0_0_1px_var(--rim)]',
            )}
          >
            {platform === 'image' && image}
            {platform === 'x' && (
              <>
                <div className='w-3/4 rounded-[2cqw]'>
                  {image}
                  <span className='absolute bottom-[1.3cqw] left-[1.3cqw] max-w-[92%] truncate rounded-[.5cqw] bg-black/80 px-[.8cqw] py-[.45cqw] text-[1.9cqw] text-white'>
                    {previewTitle}
                  </span>
                </div>
                <small className='mt-[.8cqw] w-3/4 text-[1.75cqw] text-muted-foreground'>
                  {new URL(ENV.SITE_URL).host}
                </small>
              </>
            )}
            {platform === 'linkedin' && (
              <div className='w-[68%] bg-panel'>
                {image}
                <div className='px-[2cqw] py-[1.4cqw]'>
                  <strong>{previewTitle}</strong>
                  <small className='text-[1.75cqw] text-muted-foreground'>{new URL(ENV.SITE_URL).host}</small>
                </div>
              </div>
            )}
            {platform === 'discord' && (
              <div className='w-[56%] rounded-[1cqw] border-l-[.65cqw] border-orange bg-[#26262b] px-[2.4cqw] py-[1.8cqw] text-[#fdfdff] [&_img]:rounded-[1cqw]'>
                <small className='text-[1.5cqw] text-[#d0d0d7]'>{new URL(ENV.SITE_URL).host}</small>
                <strong className='my-[.6cqw] text-[1.95cqw] text-[#82bbff]'>{previewTitle}</strong>
                <p className='mb-[1.5cqw] text-[1.65cqw] leading-[1.35]'>{description}</p>
                {image}
              </div>
            )}
          </div>
          <figcaption className='mt-[.95rem] flex items-center justify-between gap-3 font-mono text-[.84rem]/[normal] tracking-label text-muted-foreground max-[641px]:mt-3'>
            <small className='order-last font-mono text-[.8rem]/control tracking-label text-muted-foreground max-[641px]:text-[.69rem]'>
              1200 × 630 px
            </small>
            {id !== '500' && (
              <a
                target='_blank'
                rel='noopener'
                className='flex items-center gap-1.5 text-[.92rem] font-emphasis underline-offset-4 hover:underline max-[641px]:-my-2 max-[641px]:min-h-11'
                href={locale === baseLocale ? `${path}?previewLocale=${baseLocale}` : localizeHref(path, { locale })}
                hrefLang={locale}
              >
                {m.brand_open()}
                <ExternalLinkIcon aria-hidden='true' className='size-4' />
              </a>
            )}
          </figcaption>
        </figure>
        <div className='flex min-w-0 flex-col gap-[1.38rem] text-[.92rem] font-[535] max-[901px]:grid max-[901px]:grid-cols-2 max-[901px]:gap-4.5 max-[641px]:grid-cols-1 max-[641px]:gap-3.5 min-[901px]:max-[1101px]:gap-3.5'>
          <label>
            {m.brand_page()}
            <ResponsiveSelect
              containerClassName='mt-[.52rem] flex h-12 w-full rounded-[10px] text-[.96rem] hover:border-muted-foreground max-[641px]:mt-1.5 max-[641px]:h-11'
              className='pl-3.5 font-book tracking-label'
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
              containerClassName='mt-[.52rem] flex h-12 w-full rounded-[10px] text-[.96rem] hover:border-muted-foreground max-[641px]:mt-1.5 max-[641px]:h-11'
              className='pl-3.5 font-book tracking-label'
              aria-label={m.brand_language()}
              value={locale}
              options={LOCALE_OPTIONS}
              onValueChange={(value) => {
                if (isLocale(value)) change({ locale: value })
              }}
            />
          </label>
          <fieldset>
            <legend>{m.brand_platform()}</legend>
            <div className='mt-[.52rem] flex gap-0.5 rounded-[11px] bg-muted p-1 max-[641px]:mt-1.5'>
              {platforms.map(({ key, label }) => (
                <button
                  type='button'
                  key={key}
                  aria-pressed={platform === key}
                  className='h-9.5 flex-[1_0_auto] rounded-lg px-1.75 text-sm/[normal] font-emphasis tracking-label text-copy hover:text-foreground aria-pressed:bg-panel aria-pressed:text-foreground aria-pressed:shadow-[0_1px_3px_#0002,0_0_0_1px_var(--rim)]'
                  onClick={() => {
                    change({ platform: key })
                  }}
                >
                  {typeof label === 'string' ? label : label()}
                </button>
              ))}
            </div>
          </fieldset>
          <a
            href={url}
            download={`nelson-lai-${id}-${locale}.webp`}
            className={cn(primaryActionStyle, 'mt-[.36rem] max-[901px]:h-12 max-[901px]:self-end')}
          >
            <DownloadIcon aria-hidden='true' />
            {m.brand_download()}
          </a>
        </div>
      </div>
      <div className='mt-[clamp(40px,4.2vw,64px)] mb-[1.6rem] flex flex-wrap items-center justify-between gap-3 border-t pt-[2.6rem] max-[641px]:mb-[1.1rem] max-[641px]:pt-8'>
        <h2 className={cn(infoHeading, 'mr-auto max-[641px]:text-[1.5rem] max-[481px]:w-full')}>{m.common_assets()}</h2>
        <ExternalLink
          href={SITE.designSystem}
          className='flex items-center gap-1.5 text-[.92rem] font-emphasis underline-offset-4 hover:underline max-[641px]:-my-2 max-[641px]:min-h-11'
        >
          {m.nav_design()} <ExternalLinkIcon aria-hidden='true' className='size-4' />
        </ExternalLink>
      </div>
      <div className='grid gap-[1.6rem] max-[641px]:gap-6 min-[641px]:max-[1101px]:gap-4 min-[901px]:grid-cols-3'>
        {[
          [m.brand_logo(), '/mark.svg'],
          [m.brand_favicon(), '/favicon.svg', '/favicon.ico'],
          [m.brand_app(), '/apple-touch-icon.png'],
        ].map(([label, ...files], i) => (
          <div key={label}>
            <div
              className={cn(
                'relative flex h-[clamp(154px,14vw,195px)] items-center justify-center gap-8 rounded-panel after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-rim min-[901px]:max-[1101px]:gap-[1.2rem]',
                i === 0 && 'bg-[#181818]',
                i === 1 && 'bg-muted',
                i === 2 &&
                  'bg-panel bg-[radial-gradient(var(--border)_1px,transparent_1.2px)] bg-size-[13px_13px] bg-center',
              )}
            >
              {i === 0 && <Logo aria-hidden='true' variant='dark' className='h-auto w-26.5' />}
              {i === 1 &&
                [16, 32, 64].map((size) => (
                  <span className='grid grid-rows-[64px_18px] place-items-center gap-3' key={size}>
                    <img src={files[0]} width={size} height={size} alt='' />
                    <small className='font-mono text-[.72rem]/control tracking-label text-copy'>{size}px</small>
                  </span>
                ))}
              {i === 2 && (
                <img
                  src={files[0]}
                  width={86}
                  height={86}
                  alt=''
                  className='rounded-[22%] shadow-[0_4px_8px_#0002,0_20px_20px_-14px_#0005]'
                />
              )}
            </div>
            <div className='mt-[.8rem] flex items-center gap-2 text-[1.1rem] font-[550] max-[1101px]:text-body max-[641px]:mt-2.5 max-[481px]:flex-wrap'>
              <span className='mr-auto'>{label}</span>
              {files.map((file) => (
                <a
                  className='flex items-center gap-1.25 rounded-lg border p-2 font-mono text-[.77rem]/control font-normal tracking-label hover:bg-muted max-[641px]:min-h-11'
                  href={file}
                  aria-label={`${label} ${file.split('.').at(-1)?.toUpperCase()}`}
                  download
                  key={file}
                >
                  <DownloadIcon aria-hidden='true' className='size-4' />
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
