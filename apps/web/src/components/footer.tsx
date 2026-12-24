import { ExternalLink } from '@detent/ui/components/external-link'
import { css, cx } from '@detent/ui/css'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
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
      className={css({
        borderTopWidth: '1px',
        paddingTop: '[1.55rem]',
        color: 'copy',
        fontSize: '[.94rem]',
        backgroundColor: 'background',
        '& :is(a, button)': { display: 'inline-flex', alignItems: 'center' },
        _mobile: { '& :is(a, button)': { minWidth: '11', minHeight: '11' } },
        _pointerCoarse: { '& :is(a, button)': { minWidth: '11', minHeight: '11' } },
        '& a:hover': { textUnderlineOffset: '4px', textDecorationLine: 'underline' },
      })}
    >
      <div
        className={css({
          width: '[min(84%, 1180px)]',
          marginInline: 'auto',
          '@media (width < 1101px)': { width: '[89%]' },
          '@media (width < 921px)': { width: '[91%]' },
          '@media (width < 561px)': { width: '[89.5%]' },
        })}
      >
        <div
          className={css({
            display: 'flex',
            gap: '[1.4rem]',
            alignItems: 'center',
            fontFamily: 'mono',
            fontSize: '[.83rem]',
            fontWeight: '[430]',
            letterSpacing: 'label',
            lineHeight: '[1.25]',
            _cjk: { letterSpacing: 'normal' },
            '@media (width < 601px)': { gap: '[.84rem]', fontSize: '[.77rem]' },
          })}
        >
          <button
            type='button'
            className={cx(
              'group',
              css({
                display: 'flex',
                gap: '[.64rem]',
                alignItems: 'center',
                minHeight: '11',
                fontSize: '[.8rem]',
                whiteSpace: 'nowrap',
              }),
            )}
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
              className={css({
                borderRadius: 'full',
                boxSize: '[.55rem]',
                marginLeft: '1',
                color: 'signal-ink',
                backgroundColor: 'currentColor',
                boxShadow: '[0 0 0 4px color-mix(in oklab, currentcolor 12%, transparent)]',
                ':where(.group)[aria-busy=true] &': { color: 'muted-foreground' },
                ':where(.group)[data-state=online] &': { color: 'positive' },
              })}
            />
            <span>{label}</span>
          </button>
          <div
            aria-hidden='true'
            className={css({
              flex: '1',
              height: '[.72rem]',
              backgroundImage: '[repeating-linear-gradient(90deg, var(--edge-hover) 0 1px, transparent 1px 8px)]',
              opacity: 0.68,
              '@media (width < 366px)': { display: 'none' },
            })}
          />
        </div>

        <nav
          className={css({
            display: 'grid',
            columnGap: '4',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            rowGap: '8',
            paddingBottom: '10',
            paddingTop: '8',
            '@media (width >= 601px)': { gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' },
            _desktop: {
              gap: '6',
              gridTemplateColumns: '2.1fr 1fr 1.4fr 1fr 1fr',
              paddingBottom: '[3.3rem]',
              paddingTop: '11',
            },
            '& > :where(div)': {
              display: 'flex',
              gap: '3.25',
              alignItems: 'flex-start',
              flexDirection: 'column',
              minWidth: '0',
              overflowWrap: 'anywhere',
            },
            _mobile: { '& > :where(div)': { rowGap: '0' } },
            _pointerCoarse: { '& > :where(div)': { rowGap: '0' } },
          })}
          aria-label={m.nav_footer()}
        >
          <div
            className={css({
              _mobile: { gridColumn: '1 / -1' },
              '@media (width >= 561px)': {
                _mobile: {
                  '&:first-child': { gap: '[1.4rem]', alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap' },
                },
              },
            })}
          >
            <Link
              to='/'
              aria-label={SITE.author}
              className={css({ color: 'foreground', _desktop: { paddingBottom: '2' } })}
            >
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

        <div
          className={css({
            display: 'flex',
            gap: '6',
            alignItems: 'center',
            borderTopWidth: '1px',
            paddingBottom: '10',
            paddingTop: '[1.6rem]',
            fontSize: '[.86rem]',
            _mobile: { rowGap: '0.5' },
            '@media (width < 601px)': { flexWrap: 'wrap' },
            '@media (width < 561px)': { columnGap: '4' },
            _pointerCoarse: { rowGap: '0.5' },
            '& a[aria-current]': { color: 'foreground' },
          })}
        >
          <span
            className={css({ marginRight: 'auto', '@media (width < 601px)': { width: 'full' } })}
          >{`© ${year} ${SITE.author}`}</span>
          <Link to='/terms'>{m.common_labels_terms()}</Link>
          <Link to='/privacy'>{m.common_labels_privacy()}</Link>
        </div>
      </div>
    </footer>
  )
}
