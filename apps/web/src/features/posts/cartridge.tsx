import type { PostSummary } from './types'

import { cartridgeColors } from '@nelsonlaidev/devices/nl02'

import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

const labels = { testing: m.blog_testing, design: m.blog_design, dev: m.blog_dev, notes: m.blog_notes }

const stampFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Hong_Kong' })

export function postEdition(post: PostSummary) {
  const { topic } = post
  const label = labels[topic]()
  const lines =
    post.cartridge.lines ??
    post.englishTitle
      .match(/.{1,16}(?=\s|$)|.{1,16}/gu)
      ?.slice(0, 2)
      .map((line) => line.trim())
      .filter(Boolean)
  const stamp = stampFormat.format(new Date(post.publishedAt)).replaceAll('-', '.')
  const date = new Intl.DateTimeFormat(getLocale(), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'Asia/Hong_Kong',
  }).format(new Date(post.publishedAt))

  return {
    topic,
    stamp,
    date,
    label,
    get aliases() {
      return [
        post.slug,
        post.description,
        post.lead,
        post.summary,
        post.englishTitle,
        ...post.translatedTitles,
        topic,
        label,
        ...(post.keywords ?? []),
        post.publishedAt.slice(0, 10),
        date,
      ].join(' ')
    },
    summary: post.summary ?? post.description,
    lead: post.lead ?? post.description,
    color: post.cartridge.color ?? cartridgeColors[topic],
    icon: post.cartridge.icon ?? topic,
    lines: [lines?.[0] ?? post.englishTitle, lines?.[1] ?? post.publishedAt.slice(0, 4)],
  }
}
