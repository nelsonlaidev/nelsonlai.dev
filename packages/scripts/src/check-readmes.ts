import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { dirname, join } from 'node:path/posix'

import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '../../..')

// Include new documentation before it has been staged, but skip ignored build output.
const paths = new Set(
  // Resolve the developer's Git installation rather than assuming a platform-specific path.
  // oxlint-disable-next-line sonarjs/no-os-command-from-path
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
    cwd: root,
    encoding: 'utf-8',
  })
    .split('\0')
    .filter(Boolean),
)

const targets = new Set(paths)

for (const path of paths) {
  let parent = dirname(path)
  while (parent !== '.') {
    targets.add(parent)
    parent = dirname(parent)
  }
}

const files = [...paths].filter((p) => /(?:^|\/)README\.md$/.test(p))
const problems: string[] = []
let links = 0

for (const file of [...files, 'ASSETS.md', 'NOTICE.md', 'docs/development.md']) {
  const body = readFileSync(path.resolve(root, file), 'utf-8').replaceAll(/^```[^\n]*\n[\s\S]*?^```/gm, '')
  for (const match of body.matchAll(/\]\(([^)]+)\)|(?:src|srcset|href)="([^"]+)"/g)) {
    const url = match.slice(1).join('')
    if (/^(?:https?|mailto):/.test(url)) continue
    links += 1
    const [pathname, anchor] = url.split('#')
    const dest = pathname ? join(dirname(file), decodeURIComponent(pathname)).replace(/\/$/, '') : file
    if (!targets.has(dest)) {
      problems.push(`${file} → ${url}`)
    } else if (anchor && dest.endsWith('.md')) {
      const markdown = readFileSync(path.resolve(root, dest), 'utf-8')
      const headings = [...markdown.matchAll(/^#+ (.+)$/gm)].map((h) =>
        (h[1] ?? '')
          .toLowerCase()
          .replaceAll(/[^\w -]/g, '')
          .replaceAll(' ', '-'),
      )
      if (!headings.includes(anchor)) problems.push(`${file} → ${url}`)
    }
  }
}

const sizes = {
  'hero-light': [2400, 1000],
  'hero-dark': [2400, 1000],
  assembly: [1800, 830],
  collection: [1800, 960],
  preview: [900, 420],
  video: [880, 520],
  guestbook: [880, 520],
  pass: [880, 520],
  dashboard: [880, 520],
  detent: [880, 520],
}

await Promise.all(
  Object.entries(sizes).map(async ([name, [width, height]]) => {
    const meta = await sharp(path.resolve(root, `.github/images/${name}.webp`)).metadata()
    if (meta.width !== width || (meta.pageHeight ?? meta.height) !== height)
      problems.push(`${name} has incorrect dimensions`)
    if (name === 'preview' && (meta.loop !== 0 || meta.delay?.reduce((sum, n) => sum + n, 0) !== 8000))
      problems.push('Expected an eight-second repeating preview')
  }),
)

if (problems.length > 0) throw new Error(problems.join('\n'))
console.log(
  'Checked %d READMEs, %d local references and %d illustrations.',
  files.length,
  links,
  Object.keys(sizes).length,
)
