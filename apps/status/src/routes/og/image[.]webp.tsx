import geist from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?inline'
import mono from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?inline'
import enclosure from '@nelsonlaidev/devices/nl12/nl12-compact.webp?inline'
import compact from '@nelsonlaidev/devices/projections/nl12-compact.json'
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH } from '@nelsonlaidev/seo'
import { Logo } from '@nelsonlaidev/ui/components/logo'
import { createFileRoute } from '@tanstack/react-router'
import { render } from 'takumi-js'

import { ENV } from '@/env'
import { SITE } from '@/lib/site'

const domain = new URL(ENV.SITE_URL).hostname

const fonts = [
  { name: 'Geist', data: Buffer.from(geist.split(',')[1] ?? '', 'base64') },
  { name: 'Geist Mono', data: Buffer.from(mono.split(',')[1] ?? '', 'base64') },
]

const waveform =
  'M0 90H25C40 90 43 72 53 72S66 108 76 108S90 49 102 49S117 140 130 140S148 22 162 22S180 158 194 158S212 46 225 46S240 119 252 119S267 78 278 78S292 90 306 90H330'

// Share the first render across crawlers and retry if it fails.
let image: ReturnType<typeof render> | undefined

export const Route = createFileRoute('/og/image.webp')({
  server: {
    handlers: {
      GET: async () => {
        image ??= render(<StatusCard />, {
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          format: 'webp',
          quality: 90,
          emoji: 'from-font',
          fonts,
        })

        try {
          return new Response(await image, {
            headers: {
              'Content-Type': 'image/webp',
              'Cache-Control': import.meta.env.DEV ? 'no-store' : 'public, max-age=300, s-maxage=3600',
            },
          })
        } catch (error) {
          image = undefined

          throw error
        }
      },
    },
  },
})

function StatusCard() {
  return (
    <div style={{ width: '100%', height: '100%', backgroundColor: '#f7f7f4', color: '#191919', fontFamily: 'Geist' }}>
      <svg
        width={OG_IMAGE_WIDTH}
        height={OG_IMAGE_HEIGHT}
        viewBox={`0 0 ${OG_IMAGE_WIDTH} ${OG_IMAGE_HEIGHT}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <pattern id='grid' width='22' height='22' patternUnits='userSpaceOnUse'>
            <circle cx='2' cy='2' r='1.35' fill='#c6c5c2' />
          </pattern>
          <radialGradient id='shadow'>
            <stop stopColor='#111' stopOpacity='.32' />
            <stop offset='1' stopColor='#18181a' stopOpacity='0' />
          </radialGradient>
        </defs>

        <rect x='670' y='104' width='476' height='422' fill='url(#grid)' />
        <path d='M72 102H1140M72 527H1140' stroke='#cececa' strokeWidth='2' />
        <path
          d='M670 94v16m-8 -8h16M670 519v16m-8 -8h16M1140 94v16m-8 -8h16M1140 519v16m-8 -8h16'
          stroke='#949492'
          strokeWidth='2'
        />
        <ellipse cx='905' cy='472' rx='226' ry='32' fill='url(#shadow)' />

        {Array.from({ length: 40 }, (_, i) => (
          <rect
            key={i}
            x={966 + i * 4.4}
            y={558}
            width={1 + ((domain.codePointAt(i % domain.length) ?? 0) % 3)}
            height={31}
            fill='#1c1c1e'
          />
        ))}
      </svg>

      <div style={{ position: 'absolute', left: 72, top: 33, fontSize: 31, fontWeight: 600, letterSpacing: '-0.04em' }}>
        {SITE.name}
      </div>
      <Logo variant='light' width={55} height={39} style={{ position: 'absolute', right: 60, top: 34 }} />

      <div
        style={{
          position: 'absolute',
          left: 68,
          top: 177,
          display: 'flex',
          alignItems: 'baseline',
          fontSize: 114,
          fontWeight: 600,
          letterSpacing: '-0.055em',
        }}
      >
        Status
        <span style={{ width: 16, height: 16, borderRadius: 3, backgroundColor: '#ff561c', marginLeft: 6 }} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 73,
          top: 333,
          width: 530,
          color: '#454549',
          fontSize: 36,
          lineHeight: 1.32,
          letterSpacing: '-0.025em',
          textWrap: 'balance',
        }}
      >
        Service availability, uptime, and incident history.
      </div>

      <div style={{ position: 'absolute', left: 705, top: 146, width: 400, height: 339 }}>
        <img src={enclosure} alt='' width={400} height={339} />
        <svg viewBox='0 0 330 180' style={{ position: 'absolute', ...compact.screen }}>
          <defs>
            <pattern id='scope' width='30' height='30' patternUnits='userSpaceOnUse'>
              <path d='M30 0H0V30' fill='none' stroke='#fff' strokeOpacity='.16' strokeWidth='1.5' />
            </pattern>
          </defs>

          <rect width='330' height='180' fill='url(#scope)' />
          <path d='M165 0V180M0 90H330' stroke='#fff' strokeOpacity='.28' strokeDasharray='2 5' />
          <path d={waveform} fill='none' stroke='#ff561c' strokeOpacity='.15' strokeWidth='11' />
          <path d={waveform} fill='none' stroke='#ff743a' strokeWidth='4' />
        </svg>

        {([compact.previous, compact.next] as const).map((button, i) => (
          <div
            key={button.left}
            style={{ position: 'absolute', ...button, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <svg width={28} height={28} viewBox='0 0 24 24'>
              <path
                d={i ? 'm9 18 6-6-6-6' : 'm15 18-6-6 6-6'}
                stroke='#181818'
                fill='none'
                strokeWidth={2.2}
                strokeLinecap='round'
                strokeLinejoin='round'
              />
            </svg>
          </div>
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          top: 528,
          left: 73,
          height: 94,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          fontFamily: 'Geist Mono',
          fontSize: 22,
          letterSpacing: '-0.025em',
        }}
      >
        <span style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: '#ff561c' }} />
        {domain}
      </div>
    </div>
  )
}
