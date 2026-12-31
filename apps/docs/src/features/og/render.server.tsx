import type { Page } from '@/features/pages/source.server'

import geist from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?inline'
import mono from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?inline'
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from '@nelsonlaidev/seo'
import { createRange } from '@nelsonlaidev/utils'
import { render } from 'takumi-js'

import { ENV } from '@/env'
import { SITE } from '@/lib/site'

import symbol from '../../../public/detent.svg?raw'

const logo = symbol.replace('currentColor', '#131313')
const domain = new URL(ENV.SITE_URL).hostname
const fonts = [
  { name: 'Geist', data: Buffer.from(geist.split(',')[1] ?? '', 'base64') },
  { name: 'Geist Mono', data: Buffer.from(mono.split(',')[1] ?? '', 'base64') },
]

export async function renderShareImage(page: Page) {
  return render(
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#fcfcfc',
        color: '#131313',
        fontFamily: 'Geist',
        display: 'flex',
        flexDirection: 'column',
        padding: '56px 72px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <img src={`data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}`} width={56} height={56} alt='' />
        <span style={{ fontSize: 28, fontWeight: 500, letterSpacing: '-0.02em' }}>{page.section}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1, gap: 20 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            fontWeight: 600,
            fontSize: 108,
            lineHeight: 1.1,
            letterSpacing: '-0.055em',
          }}
        >
          {page.slug === 'index' ? `${SITE.name} UI` : page.title}
          <span style={{ color: '#ff561c' }}>.</span>
        </div>
        <div style={{ fontSize: 34, lineHeight: 1.35, color: '#505053', letterSpacing: '-0.02em', maxWidth: 990 }}>
          {page.description}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '2px solid #d9d9dc',
          paddingTop: 26,
        }}
      >
        <span style={{ fontFamily: 'Geist Mono', fontSize: 24 }}>{domain}</span>
        <div style={{ display: 'flex', alignItems: 'end', gap: 8 }}>
          {createRange(41).map((i) => (
            <div
              key={i}
              style={{
                width: i === 30 ? 5 : 2,
                minHeight: i === 30 ? 40 : 0,
                height: i % 5 === 0 ? 28 : 14,
                backgroundColor: i === 30 ? '#ff561c' : '#88888b',
              }}
            />
          ))}
        </div>
      </div>
    </div>,
    {
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
      format: 'webp',
      quality: 90,
      fonts,
    },
  )
}
