import { ExternalLink } from '@detent/ui/components/external-link'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { cn } from 'cn'
import { useInView } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { trackEvent } from '@/lib/analytics'
import { HEADER_LINKS } from '@/lib/navigation'
import { SITE } from '@/lib/site'
import { PRIMARY_SOCIAL_LINKS } from '@/lib/social-links'
import { m } from '@/paraglide/messages'
import { getLocale, localizeHref } from '@/paraglide/runtime'

import { NowPlaying } from './now-playing'
import { SiteLogo } from './site-logo'

export function Footer() {
  const [year] = useState(() => new Date().getUTCFullYear())
  const footerRef = useRef<HTMLElement>(null)
  const visible = useInView(footerRef, { margin: '220px' })

  const health = useQuery({
    queryKey: ['site-health'],
    enabled: visible,
    retry: false,
    staleTime: 0,
    refetchInterval: 60_000,
    networkMode: 'always',
    queryFn: async ({ signal }) => {
      if (!navigator.onLine) return 'offline'

      const response = await fetch('/health', {
        cache: 'no-store',
        signal: AbortSignal.any([signal, AbortSignal.timeout(5500)]),
      })

      return response.status === 204 ? 'online' : 'unknown'
    },
    meta: { errorHandledLocally: true },
  })

  const { refetch } = health

  useEffect(() => {
    if (!visible) return

    function checkConnection() {
      if (!document.hidden) void refetch()
    }

    globalThis.addEventListener('online', checkConnection)
    globalThis.addEventListener('offline', checkConnection)

    return () => {
      globalThis.removeEventListener('online', checkConnection)
      globalThis.removeEventListener('offline', checkConnection)
    }
  }, [refetch, visible])

  const state = health.isError ? 'unknown' : (health.data ?? 'pending')
  const label = { pending: m.nav_loading, online: m.nav_online, offline: m.nav_offline, unknown: m.nav_unavailable }[
    state
  ]()

  return (
    <footer
      ref={footerRef}
      id='footer'
      className='border-t bg-background pt-[1.55rem] text-[.94rem] text-link [&_:is(a,button)]:inline-flex [&_:is(a,button)]:items-center max-[801px]:[&_:is(a,button)]:min-h-11 max-[801px]:[&_:is(a,button)]:min-w-11 pointer-coarse:[&_:is(a,button)]:min-h-11 pointer-coarse:[&_:is(a,button)]:min-w-11 [&_a:hover]:underline [&_a:hover]:underline-offset-4'
    >
      <div className='mx-auto w-[min(84%,1180px)] max-[1101px]:w-[89%] max-[921px]:w-[91%] max-[561px]:w-[89.5%]'>
        <div className='flex items-center gap-[1.4rem] font-mono text-[.83rem]/[1.25] font-[430] tracking-[-.02em] in-[:is(:lang(zh),:lang(ja))]:tracking-normal max-[601px]:gap-[.84rem] max-[601px]:text-[.77rem]'>
          <button
            type='button'
            className='group flex min-h-11 items-center gap-[.64rem] text-[.8rem] whitespace-nowrap'
            title={m.nav_check_status()}
            aria-label={`${label} · ${m.nav_check_status()}`}
            aria-busy={health.isFetching}
            disabled={health.isFetching}
            data-state={state}
            onClick={() => {
              void refetch()
            }}
          >
            <i
              aria-hidden='true'
              className={cn(
                'ml-1 size-[.55rem] rounded-full bg-current text-signal-ink ring-4 ring-current/12',
                'group-aria-busy:text-muted-foreground group-data-[state=online]:text-[#26aa68]',
              )}
            />
            <span>{label}</span>
          </button>
          <div
            aria-hidden='true'
            className='h-[.72rem] flex-1 bg-[repeating-linear-gradient(90deg,var(--edge-hover)_0_1px,transparent_1px_8px)] opacity-68 max-[366px]:hidden'
          />
        </div>

        <nav
          className={cn(
            'grid grid-cols-2 gap-x-4 gap-y-8 pt-8 pb-10',
            'min-[601px]:grid-cols-4 min-[801px]:grid-cols-[2.1fr_1fr_1.4fr_1fr_1fr] min-[801px]:gap-6',
            'min-[801px]:pt-11 min-[801px]:pb-[3.3rem]',
            '[&>div]:flex [&>div]:min-w-0 [&>div]:flex-col [&>div]:items-start [&>div]:gap-3.25 max-[801px]:[&>div]:gap-y-0 pointer-coarse:[&>div]:gap-y-0',
            '[&>div]:wrap-anywhere',
          )}
          aria-label={m.nav_footer()}
        >
          <div
            className={cn(
              'max-[801px]:col-span-full',
              'min-[561px]:max-[801px]:flex-row! min-[561px]:max-[801px]:flex-wrap',
              'min-[561px]:max-[801px]:items-center! min-[561px]:max-[801px]:gap-[1.4rem]!',
            )}
          >
            <Link to='/' aria-label={SITE.author} className='text-foreground min-[801px]:pb-2'>
              <SiteLogo />
            </Link>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <NowPlaying nearby={visible} />
          </div>

          <div>
            {HEADER_LINKS.filter((link) => ['/projects', '/blog', '/about', '/guestbook'].includes(link.to)).map(
              (link) => (
                <Link key={link.to} to={link.to}>
                  {link.label()}
                </Link>
              ),
            )}
          </div>

          <div>
            <Link to='/uses'>{m.nav_uses()}</Link>
            <Link to='/dashboard'>{m.nav_dashboard()}</Link>
            <Link to='/brand'>{m.nav_brand()}</Link>
            <Link to='/design'>{m.nav_design()}</Link>
          </div>

          <div>
            {PRIMARY_SOCIAL_LINKS.map(({ href, title }) => (
              <ExternalLink key={href} href={href}>
                {title}
              </ExternalLink>
            ))}
          </div>

          <div>
            <ExternalLink
              href={SITE.repository}
              onClick={() => {
                trackEvent('github_click')
              }}
            >
              {m.common_labels_source_code()}
            </ExternalLink>
            <a href={localizeHref('/rss.xml', { locale: getLocale() })}>RSS</a>
          </div>
        </nav>

        <div className='flex items-center gap-6 border-t pt-[1.6rem] pb-10 text-[.86rem] max-[801px]:gap-y-0.5 max-[601px]:flex-wrap max-[561px]:gap-x-4 pointer-coarse:gap-y-0.5 [&_a[aria-current]]:text-foreground'>
          <span className='mr-auto max-[601px]:w-full'>{`© ${year} ${SITE.author}`}</span>
          <Link to='/terms'>{m.common_labels_terms()}</Link>
          <Link to='/privacy'>{m.common_labels_privacy()}</Link>
        </div>
      </div>
    </footer>
  )
}
