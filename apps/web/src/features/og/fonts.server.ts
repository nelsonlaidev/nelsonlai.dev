import type { FontDetails } from 'takumi-js'
import type { Locale } from '@/paraglide/runtime'

import geistLatinExt from '@fontsource-variable/geist/files/geist-latin-ext-wght-normal.woff2?inline'
import geistLatin from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?inline'
import geistRanges from '@fontsource-variable/geist/unicode.json' with { type: 'json' }
import monoLatinExt from '@fontsource-variable/geist-mono/files/geist-mono-latin-ext-wght-normal.woff2?inline'
import monoLatin from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?inline'
import monoRanges from '@fontsource-variable/geist-mono/unicode.json' with { type: 'json' }
import subsets from 'virtual:og-fonts'

function decodeDataUrl(data: string) {
  return Buffer.from(data.split(',')[1] ?? '', 'base64')
}

function parseUnicodeRange(range: string): Array<[number, number]> {
  return range.split(',').map((part) => {
    const [low = '', high = low] = part.trim().slice(2).split('-')
    return [Number.parseInt(low, 16), Number.parseInt(high, 16)]
  })
}

const baseFonts: FontDetails[] = [
  { name: 'Geist', unicodeRange: parseUnicodeRange(geistRanges.latin), data: decodeDataUrl(geistLatin) },
  { name: 'Geist', unicodeRange: parseUnicodeRange(geistRanges['latin-ext']), data: decodeDataUrl(geistLatinExt) },
  { name: 'Geist Mono', unicodeRange: parseUnicodeRange(monoRanges.latin), data: decodeDataUrl(monoLatin) },
  { name: 'Geist Mono', unicodeRange: parseUnicodeRange(monoRanges['latin-ext']), data: decodeDataUrl(monoLatinExt) },
]

const decoded = new WeakMap<object, FontDetails>()
const scripts = { 'zh-TW': 'tc', 'zh-CN': 'sc', ja: 'jp' } as const

export async function cardFonts(locale: Locale, text: string) {
  const points = new Set<number>()
  for (const char of text) {
    const point = char.codePointAt(0)
    if (point) points.add(point)
  }

  const script = locale === 'ja' || locale === 'zh-CN' ? scripts[locale] : scripts['zh-TW']
  const name = `noto-sans-${script}`
  const needed = subsets[script].filter((subset) => subset.points.some((point) => points.has(point)))
  if (needed.length === 0) return { fonts: baseFonts, fontFamily: 'Geist' }
  const extra = await Promise.all(
    needed.map(async (subset): Promise<FontDetails> => {
      const cached = decoded.get(subset)
      if (cached) return cached

      const { default: data } = await subset.load()
      const font: FontDetails = {
        name,
        unicodeRange: subset.points.map((point) => [point, point]),
        data: decodeDataUrl(data),
      }

      decoded.set(subset, font)
      return font
    }),
  )
  return { fonts: [...baseFonts, ...extra], fontFamily: `Geist, ${name}` }
}
