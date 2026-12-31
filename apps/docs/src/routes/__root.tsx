import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@nelsonlaidev/devices/nl11/nl11.css'

import geistLatinFont from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url'
import { createIconLinks, createRobotsMeta } from '@nelsonlaidev/seo'
import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router'
import { RootProvider } from 'fumadocs-ui/provider/tanstack'

import { NotFound } from '@/components/not-found'
import { ENV } from '@/env'
import { seo } from '@/lib/seo'
import { SITE } from '@/lib/site'
import styles from '@/styles/index.css?url'

export const Route = createRootRoute({
  head: ({ matches }) => {
    const missing = matches.some((match) => match.status === 'notFound' || match._notFound)

    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        ...(missing ? [{ title: `Page not found | ${SITE.name}` }, createRobotsMeta({ index: false })] : []),
      ],
      links: [
        { rel: 'preload', href: geistLatinFont, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
        ...createIconLinks(),
        { rel: 'stylesheet', href: styles },
      ],
    }
  },
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

type RootDocumentProps = {
  children: React.ReactNode
}

function RootDocument(props: RootDocumentProps) {
  const { children } = props

  return (
    <html lang='en' className='scroll-pt-26 scroll-auto' suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* Route metadata deduplicates tags by name, including theme colors with different media queries. */}
        {seo.themeMeta.map((meta) => (
          <meta key={meta.media} {...meta} />
        ))}
        {import.meta.env.PROD && ENV.UMAMI_URL && ENV.UMAMI_WEBSITE_ID ? (
          <script src={`${ENV.UMAMI_URL}/script.js`} defer data-website-id={ENV.UMAMI_WEBSITE_ID} />
        ) : null}
      </head>
      <body>
        <RootProvider theme={{ attribute: ['data-theme', 'class'], hotKey: false }} search={{ enabled: false }}>
          {children}
        </RootProvider>
        <Scripts />
      </body>
    </html>
  )
}
