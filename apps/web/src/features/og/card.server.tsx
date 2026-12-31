import type { CSSProperties, ReactNode } from 'react'
import type { Font } from 'takumi-js'
import type { Locale } from '@/paraglide/runtime'

import { Logo } from '@nelsonlaidev/ui/components/logo'
import { createRange } from '@nelsonlaidev/utils'
import { measure } from 'takumi-js'

import { SITE } from '@/lib/site'

export type CardContent = {
  title: string
  description: string
  section?: string
  detail: string
  accent?: string
  label?: string
  id: string
  artwork: ReactNode
}

const titleStyle: CSSProperties = {
  width: 574,
  fontWeight: 600,
  letterSpacing: '-0.045em',
  color: '#131314',
  overflowWrap: 'anywhere',
}
const descriptionStyle: CSSProperties = {
  width: 564,
  fontWeight: 400,
  lineHeight: 1.36,
  letterSpacing: '-0.015em',
  color: '#454549',
  overflowWrap: 'anywhere',
}

export async function cardLayout(content: CardContent, locale: Locale, fonts: Font[], fontFamily: string) {
  const east = locale === 'zh-TW' || locale === 'zh-CN' || locale === 'ja'
  const lineHeight = east ? 1.22 : 1.07
  const pageSize = east ? 76 : 89
  let size = content.accent ? 72 : pageSize
  let body = east ? 27 : 30
  let previousTitle: Awaited<ReturnType<typeof measure>> | undefined
  let previousDescription: Awaited<ReturnType<typeof measure>> | undefined
  // Measure with the renderer's actual fonts, including mixed Latin and CJK runs.
  for (;;) {
    const title: CSSProperties = {
      ...titleStyle,
      fontFamily,
      fontSize: size,
      lineHeight,
      textWrap: east ? 'balance' : 'wrap',
    }
    const description: CSSProperties = { ...descriptionStyle, fontFamily, fontSize: body, textWrap: 'balance' }
    // Each measurement determines the next font sizes.
    // oxlint-disable-next-line no-await-in-loop
    const [heading, copy] = await Promise.all([
      previousTitle ?? measure(<div style={title}>{content.title}</div>, { fonts, lang: locale }),
      previousDescription ?? measure(<div style={description}>{content.description}</div>, { fonts, lang: locale }),
    ])
    const tall = heading.height + copy.height + 22 > 398
    const shrinkTitle = (heading.height > size * lineHeight * 3 + 1 || tall) && size > 38
    const shrinkDescription = (copy.height > body * 1.36 * 4 + 1 || tall) && body > 21
    if (!shrinkTitle && !shrinkDescription) return { title, description }
    previousTitle = shrinkTitle ? undefined : heading
    previousDescription = shrinkDescription ? undefined : copy
    if (shrinkTitle) size = Math.max(38, size - 4)
    if (shrinkDescription) body = Math.max(21, body - 2)
  }
}

export function Card(props: {
  content: CardContent
  layout: Awaited<ReturnType<typeof cardLayout>>
  fontFamily: string
}) {
  const { content, layout, fontFamily } = props
  const { title, description, section, detail, accent, id, artwork } = content
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        backgroundColor: '#f7f7f4',
        color: '#191919',
        fontFamily,
      }}
    >
      <svg width={1200} height={630} viewBox='0 0 1200 630' style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id='grid' width='22' height='22' patternUnits='userSpaceOnUse'>
            <circle cx='2' cy='2' r='1.35' fill='#c6c5c2' />
          </pattern>
          <radialGradient id='shadow'>
            <stop stopColor='#111' stopOpacity='.32' />
            <stop offset='1' stopColor='#18181a' stopOpacity='0' />
          </radialGradient>
        </defs>
        {accent && (
          <g>
            <rect width={34} height={630} fill={accent} />
            {createRange(33).map((i) => (
              <path key={i} d={`M8 ${27 + i * 18}h${i % 4 ? 8 : 18}`} stroke='#111' strokeWidth={2} />
            ))}
          </g>
        )}
        <rect x='670' y='104' width='476' height='426' fill='url(#grid)' />
        <path d='M72 102H1140M72 527H1140' stroke='#cececa' strokeWidth='2' />
        <path
          d='M670 94v16m-8 -8h16M670 519v16m-8 -8h16M1140 94v16m-8 -8h16M1140 519v16m-8 -8h16'
          fill='none'
          stroke='#949492'
          strokeWidth='2'
        />
        {id !== 'brand' && id !== 'design' && id !== 'emails' && (
          <ellipse cx='922' cy='468' rx='235' ry='46' fill='url(#shadow)' />
        )}
        {createRange(40).map((i) => (
          <rect
            key={i}
            x={966 + i * 4.4}
            y={558}
            width={1 + ((id.codePointAt(i % id.length) ?? 0) % 3)}
            height={31}
            fill='#1c1c1e'
          />
        ))}
      </svg>
      <Logo variant='light' width={55} height={39} style={{ position: 'absolute', right: 60, top: 34 }} />
      <div
        style={{
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          left: 72,
          top: 0,
          height: 105,
          fontSize: 31,
          fontWeight: 600,
          letterSpacing: '-0.04em',
        }}
      >
        {SITE.author}
        {section && <span style={{ marginLeft: 22, fontSize: 28, color: '#aaa', fontWeight: 400 }}>/</span>}
        {section && (
          <span style={{ marginLeft: 20, fontSize: 26, color: '#515155', fontWeight: 460, letterSpacing: '-0.02em' }}>
            {section}
          </span>
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 69,
          top: 104,
          height: 422,
          width: 578,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 22,
        }}
      >
        <div style={{ ...layout.title, lineClamp: 3, overflow: 'hidden' }}>{title}</div>
        <div style={{ ...layout.description, marginLeft: 4, lineClamp: 4, overflow: 'hidden' }}>{description}</div>
      </div>
      {artwork}
      <div
        style={{ position: 'absolute', display: 'flex', alignItems: 'center', left: 73, top: 528, height: 94, gap: 16 }}
      >
        <div style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: accent ?? '#ff561c' }} />
        <div
          style={{
            width: 825,
            fontFamily: `Geist Mono, ${fontFamily}`,
            fontSize: 22,
            fontWeight: 500,
            letterSpacing: '-0.025em',
            color: '#333337',
            lineClamp: 1,
            overflow: 'hidden',
          }}
        >
          {detail}
        </div>
      </div>
    </div>
  )
}
