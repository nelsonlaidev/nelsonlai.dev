import '@fontsource-variable/geist/wght.css'
import '@fontsource-variable/geist-mono/wght.css'

import geist from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'
import mono from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?url'
import { createIconLinks, createRobotsMeta } from '@nelsonlaidev/seo'
import { getThemeScript, ThemeProvider } from '@nelsonlaidev/ui/components/theme-provider'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { createRootRoute, HeadContent, Link, Scripts } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { ArrowLeftIcon } from 'lucide-react'

import { MainLayout } from '@/components/main-layout'
import { seo } from '@/lib/seo'
import { SITE } from '@/lib/site'
import appCss from '@/styles/index.css?url'

export const Route = createRootRoute({
  head: ({ matches }) => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ...(matches.some((match) => match.status === 'notFound' || match._notFound)
        ? [{ title: `Page Not Found | ${SITE.name}` }, createRobotsMeta({ index: false })]
        : []),
    ],
    links: [
      ...createIconLinks(),
      { rel: 'stylesheet', href: appCss },
      { rel: 'preload', href: geist, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'preload', href: mono, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

function NotFound() {
  return (
    <MainLayout>
      <div className='flex min-h-[60svh] flex-col items-center justify-center text-center'>
        <div className='relative text-[clamp(6rem,21vw,11rem)] leading-none font-medium tracking-display'>
          404
          <svg
            aria-hidden='true'
            viewBox='0 0 100 60'
            className='absolute top-1/2 left-1/2 w-1/3 -translate-1/2 fill-none stroke-orange'
            strokeWidth='4'
            strokeLinejoin='round'
            strokeLinecap='round'
          >
            <path d='M2 30H32L40 20L48 53L57 7L65 30H98' />
          </svg>
        </div>

        <h1 className='mt-4 text-3xl font-heading tracking-heading sm:text-4xl'>Page not found</h1>

        <Link
          to='/'
          className='mt-8 flex items-center gap-2 rounded-lg bg-foreground px-4 py-3 text-sm font-medium text-background hover:opacity-80'
        >
          <ArrowLeftIcon aria-hidden='true' size={16} />
          Back to status
        </Link>
      </div>
    </MainLayout>
  )
}

type RootDocumentProps = {
  children: React.ReactNode
}

function RootDocument(props: RootDocumentProps) {
  const { children } = props

  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        <script>{getThemeScript()}</script>
        <HeadContent />
        {seo.themeMeta.map((meta) => (
          <meta key={meta.media} {...meta} />
        ))}
      </head>

      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <TanStackDevtools plugins={[{ name: 'TanStack Router', render: <TanStackRouterDevtoolsPanel /> }]} />
        <Scripts />
      </body>
    </html>
  )
}
