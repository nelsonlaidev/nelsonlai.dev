import '@fontsource-variable/geist/wght.css'
import '@fontsource-variable/geist-mono/wght.css'

import type { QueryClient } from '@tanstack/react-query'
import type { Formats } from 'use-intl'
import type { FileRoutesById } from '@/routeTree.gen'

import geistLatinFont from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'
import geistMonoLatinFont from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?url'
import notoSansSC from '@fontsource-variable/noto-sans-sc/wght.css?url'
import notoSansTC from '@fontsource-variable/noto-sans-tc/wght.css?url'
import { Toaster } from '@nelsonlaidev/ui/components/toast'
import { TooltipProvider } from '@nelsonlaidev/ui/components/tooltip'
import { detentThemeProps, UIProvider } from '@nelsonlaidev/ui/components/ui-provider'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { ReactQueryDevtoolsPanel } from '@tanstack/react-query-devtools'
import { createRootRouteWithContext, HeadContent, Scripts, useRouterState } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { useMemo } from 'react'
import { IntlProvider } from 'use-intl'

import { ManualCopyDialog } from '@/components/clipboard'
import { MainLayout } from '@/components/main-layout'
import { NavigationSpinner } from '@/components/navigation-spinner'
import { Receiver } from '@/components/receiver'
import { ENV } from '@/env'
import { SignOutNotice } from '@/features/auth/use-sign-out'
import { analyticsFilter, useAnalytics } from '@/lib/analytics'
import { SITE } from '@/lib/site'
import { getLocalizedUrl } from '@/lib/url'

import { m } from '../paraglide/messages'
import { getLocale } from '../paraglide/runtime'
import appCss from '../styles/index.css?url'

type RouterContext = {
  queryClient: QueryClient
}

// Admin content and email previews can use either script regardless of the interface language.
const multilingualRoutes = new Set<keyof FileRoutesById>(['/admin', '/emails/'])

const INTL_FORMATS = {
  dateTime: {
    short: { year: 'numeric', month: 'short', day: 'numeric' },
    long: { dateStyle: 'medium', timeStyle: 'short' },
  },
} satisfies Formats

export const Route = createRootRouteWithContext<RouterContext>()({
  headers: () => ({
    'Cache-Control': 'private, no-store',
    Link: `<${appCss}>; rel=preload; as=style`,
  }),
  head: ({ matches }) => {
    const locale = getLocale()
    const missing = matches.some((match) => match.status === 'notFound' || match._notFound)
    const loadBothChineseFonts = matches.some((match) => multilingualRoutes.has(match.routeId))

    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { title: missing ? `404 · ${m.receiver_title()} | ${SITE.name}` : SITE.name },
      ],
      links: [
        { rel: 'stylesheet', href: appCss },
        ...(loadBothChineseFonts || locale === 'zh-TW' ? [{ rel: 'stylesheet', href: notoSansTC }] : []),
        ...(loadBothChineseFonts || locale === 'zh-CN' ? [{ rel: 'stylesheet', href: notoSansSC }] : []),
        { rel: 'icon', href: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
        { rel: 'icon', href: '/favicon-64x64.png', sizes: '64x64', type: 'image/png' },
        { rel: 'icon', href: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
        { rel: 'icon', href: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { rel: 'icon', href: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
        { rel: 'icon', href: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
        { rel: 'manifest', href: '/site.webmanifest' },
        {
          rel: 'alternate',
          type: 'application/rss+xml',
          title: SITE.name,
          href: getLocalizedUrl('/rss.xml', locale),
        },
        {
          rel: 'preload',
          href: geistLatinFont,
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous',
        },
        {
          rel: 'preload',
          href: geistMonoLatinFont,
          as: 'font',
          type: 'font/woff2',
          crossOrigin: 'anonymous',
        },
      ],
    }
  },
  notFoundComponent: RootNotFound,
  shellComponent: RootDocument,
})

type RootDocumentProps = {
  children: React.ReactNode
}

function RootDocument(props: RootDocumentProps) {
  const { children } = props
  const locale = getLocale()
  const translations = useMemo(
    () => ({
      loading: m.common_aria_labels_loading({}, { locale }),
      close: m.common_labels_close({}, { locale }),
      treeView: m.common_aria_labels_tree_view({}, { locale }),
      sidebarTitle: m.admin_sidebar_title({}, { locale }),
      sidebarDescription: m.admin_sidebar_description({}, { locale }),
      notifications: m.account_notifications({}, { locale }),
      toggleSidebar: m.common_aria_labels_toggle_sidebar({}, { locale }),
    }),
    [locale],
  )

  useAnalytics()

  const pendingHref = useRouterState({
    select: (state) =>
      state.status === 'pending' && state.resolvedLocation && state.location.href !== state.resolvedLocation.href
        ? state.location.href
        : undefined,
  })

  return (
    <html
      lang={locale}
      {...detentThemeProps('light')}
      className='has-data-video-expanded:overflow-hidden'
      suppressHydrationWarning
    >
      <head>
        <script>{`
          try {
            const theme = localStorage.getItem('theme')
            const useDark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
            document.documentElement.dataset.theme = useDark ? 'dark' : 'light'
          } catch {}
        `}</script>
        <HeadContent />
        {import.meta.env.PROD && ENV.UMAMI_URL && ENV.UMAMI_WEBSITE_ID ? (
          <>
            <script>{analyticsFilter}</script>
            <script
              src={`${ENV.UMAMI_URL}/script.js`}
              defer
              data-website-id={ENV.UMAMI_WEBSITE_ID}
              data-before-send='umamiBeforeSend'
              data-do-not-track='true'
              data-exclude-search='true'
              data-exclude-hash='true'
            />
          </>
        ) : null}
      </head>
      <body>
        <UIProvider translations={translations}>
          <IntlProvider locale={locale} formats={INTL_FORMATS}>
            <TooltipProvider>{children}</TooltipProvider>
            {pendingHref && <NavigationSpinner key={pendingHref} />}
            <ManualCopyDialog />
            <Toaster timeout={4000} limit={3} />
            <SignOutNotice />
          </IntlProvider>
        </UIProvider>
        <TanStackDevtools
          config={{ position: 'bottom-right' }}
          plugins={[
            { name: 'TanStack Router', render: <TanStackRouterDevtoolsPanel /> },
            { name: 'TanStack Query', render: <ReactQueryDevtoolsPanel /> },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}

function RootNotFound() {
  return (
    <MainLayout>
      <Receiver />
    </MainLayout>
  )
}
