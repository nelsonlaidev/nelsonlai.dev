// cspell:words evenodd
import type { PostSummary } from './types'

import { devices } from '@nelsonlaidev/brand/devices'
import { projectionMatrix } from '@nelsonlaidev/brand/projection'
import projection from '@nelsonlaidev/brand/projections/nl02.json'
import { cn } from '@nelsonlaidev/ui/cn'

import { m } from '@/paraglide/messages'
import { getLocale } from '@/paraglide/runtime'

const colors = { testing: '#ff632d', design: '#b39ef9', dev: '#88bcea', notes: '#eecc61' }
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
    color: post.cartridge.color ?? colors[topic],
    icon: post.cartridge.icon ?? topic,
    lines: [lines?.[0] ?? post.englishTitle, lines?.[1] ?? post.publishedAt.slice(0, 4)],
  }
}

export function PostIcon(props: { icon: keyof typeof labels; color: string; className?: string; print?: boolean }) {
  const { icon: topic, color, className, print } = props
  const icon = (
    <>
      {topic === 'testing' && (
        <g>
          <path
            fillRule='evenodd'
            d='M11 1h6v1h1v1h1v6h-1v2h-2v1h-5v-1h-1v3H7v3H4v2H1v-5h1v-1h1v-1h1v-1h1v-1h1V9h1V8h1V4h1V2h2ZM13 3v4h4V3Z'
          />
        </g>
      )}
      {topic === 'design' && (
        <g>
          <path d='M3 1h2v2h2v2h2v2h2v2h2v2h2v2h-5v2h2v3h-3v-2H7v-3H6v2H4v2H2V1Z' />
          <path d='M14 1h2v3h-2zM16 5h3v2h-3zM10 3h2v2h-2z' />
        </g>
      )}
      {topic === 'dev' && (
        <g>
          <path d='M6 4v3H4v2H2v2h2v2h2v3H4v-2H2v-2H0V8h2V6h2V4ZM14 4h2v2h2v2h2v4h-2v2h-2v2h-2v-3h2v-2h2V9h-2V7h-2ZM11 2h2v4h-1v4h-1v4h-1v4H7v-4h1v-4h1V6h1V2Z' />
        </g>
      )}
      {topic === 'notes' && (
        <g>
          <path fillRule='evenodd' d='M3 1h10v2h2v2h2v14H3ZM5 3v14h10V8h-4V3ZM7 10h6v2H7ZM7 13h5v2H7Z' />
        </g>
      )}
    </>
  )

  if (print) return <g transform='translate(60 59) scale(11.35)'>{icon}</g>

  return (
    <span
      className={cn(
        'grid size-[3.55rem] shrink-0 place-items-center rounded-[11px] shadow-[inset_0_0_0_1px_#14141612,inset_0_2px_0_#ffffff40,inset_0_-3px_0_#0001] max-[721px]:size-12 max-[441px]:size-[2.55rem] max-[441px]:rounded-control',
        className,
      )}
      style={{ backgroundColor: `color-mix(in srgb,${color} 87%,white)` }}
    >
      <svg
        aria-hidden='true'
        className='size-[1.85rem] fill-[#222021] max-[721px]:size-[1.55rem] max-[441px]:size-[1.4rem]'
        viewBox='0 0 20 20'
      >
        {icon}
      </svg>
    </span>
  )
}

// The ink uses its own SVG coordinates inside the full-size device viewBox.
const labelMatrix = projectionMatrix(projection.label, [860, 348])

// Code 128 symbol widths, alternating bars and spaces from value 0 through stop (106).
// oxfmt-ignore
const patterns = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
]

// The validated nine-character NL02 serial fits Code Set B without switching sets.
function barcodePath(serial: string) {
  const start = 104
  const values = Array.from(serial, (character) => (character.codePointAt(0) ?? 0) - 32)
  const checksum = values.reduce((sum, value, index) => sum + value * (index + 1), start) % 103

  // 134 modules at 1.5 units each, with at least ten clear modules on either side.
  let x = 626
  let path = ''

  for (const symbol of [start, ...values, checksum, 106]) {
    const pattern = patterns[symbol]
    if (!pattern) throw new Error(`Invalid Code 128 symbol ${symbol}`)

    for (let i = 0; i < pattern.length; i++) {
      const width = Number(pattern[i]) * 1.5
      if (i % 2 === 0) path += `M${x} 258h${width}v42h-${width}Z`
      x += width
    }
  }

  return path
}

export function cartridgeLabel(post: PostSummary, edition = postEdition(post)) {
  const { lines, color, icon, stamp } = edition
  const { serial } = post.cartridge
  const barcode = barcodePath(serial)

  const labelLines = lines.map((line) => {
    const units = line.replaceAll(/[^\x20-\x7E]|[MW]/gu, 'WW').length
    return { text: line, size: Math.min(74, Math.floor(785 / units)) }
  })
  return { lines: labelLines, color, icon, stamp, serial, barcode, labelMatrix }
}

export function Cartridge(props: { post: PostSummary; edition?: ReturnType<typeof postEdition> }) {
  const { post } = props
  const { lines, color, icon, stamp, serial, barcode } = cartridgeLabel(post, props.edition)
  const [width = 1, height = 1] = projection.size
  const [x = 0, y = 0] = projection.travel

  return (
    <span
      aria-hidden='true'
      data-post-cartridge={post.slug}
      className='relative block w-full filter-[drop-shadow(1px_4px_3px_#11111623)_drop-shadow(2px_19px_14px_#11111635)] select-none dark:filter-[brightness(.93)_drop-shadow(0_14px_16px_#0009)]'
      style={{ aspectRatio: `${width}/${height}` }}
    >
      <img alt='' src={devices.nl02.src} width={width} height={height} className='w-full' />
      <svg
        key={post.slug}
        viewBox={`0 0 ${width} ${height}`}
        className='absolute inset-0 size-full fill-[#1b1a19] opacity-95'
      >
        <g transform={`matrix(${labelMatrix.join(' ')})`}>
          <rect x='12' y='12' width='322' height='324' rx='12' fill={color} />
          <PostIcon icon={icon} color={color} print />
          {lines.map((line, i) => (
            <text
              key={i ? 'subtitle' : 'title'}
              x='369'
              y={107 + i * 90}
              fontSize={line.size}
              fontWeight={i ? 570 : 670}
              letterSpacing='-3'
            >
              {line.text}
            </text>
          ))}
          <rect x='374' y='239' width='453' height='4' />
          <text x='370' y='308' className='font-mono' fontSize='37' fontWeight='550'>
            {stamp}
          </text>
          <path d={barcode} />
          <text x='726.5' y='326' textAnchor='middle' className='font-mono' fontSize='21' letterSpacing='3'>
            {serial}
          </text>
        </g>
      </svg>
      <img
        key={`switch-${post.slug}`}
        style={{ '--travel-x': `${(x / width) * 100}%`, '--travel-y': `${(y / height) * 100}%` }}
        alt=''
        src={devices.nl02.switch}
        width={width}
        height={height}
        className='absolute inset-0 w-full drop-shadow-[0_3px_2px_#0009]'
      />
    </span>
  )
}
