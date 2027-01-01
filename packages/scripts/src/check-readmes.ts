import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { dirname, join } from 'node:path/posix'

import sharp from 'sharp'

const root = path.resolve(import.meta.dirname, '../../..')

// Include new files and exclude deleted files even before changes are staged.
const paths = new Set(
  // Resolve the developer's Git installation rather than assuming a platform-specific path.
  // oxlint-disable-next-line sonarjs/no-os-command-from-path
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
    cwd: root,
    encoding: 'utf-8',
  })
    .split('\0')
    .filter((file) => file && existsSync(path.resolve(root, file))),
)

const targets = new Set(paths)

for (const file of paths) {
  let parent = dirname(file)
  while (parent !== '.') {
    targets.add(parent)
    parent = dirname(parent)
  }
}

function hasMarkdownHeading(file: string, anchor: string) {
  const markdown = readFileSync(path.resolve(root, file), 'utf-8')

  const seen = new Set<string>()
  for (const [, heading] of markdown.matchAll(/^#+ (.+)$/gm)) {
    const base = heading
      ?.toLowerCase()
      .replaceAll(/[^\p{L}\p{N}\p{M}_ -]/gu, '')
      .replaceAll(' ', '-')
    if (!base) continue
    let id = base
    let count = 0
    while (seen.has(id)) {
      count += 1
      id = `${base}-${count}`
    }
    seen.add(id)
    if (id === decodeURIComponent(anchor)) return true
  }

  return false
}

const readmes = [...paths].filter((file) => /(?:^|\/)README\.md$/.test(file))
const problems: string[] = []
let localLinks = 0

for (const file of [...readmes, 'AGENTS.md', 'ASSETS.md', 'NOTICE.md', 'docs/development.md']) {
  const body = readFileSync(path.resolve(root, file), 'utf-8').replaceAll(/^```[^\n]*\n[\s\S]*?^```/gm, '')

  for (const [, markdownLink, htmlLink] of body.matchAll(/\]\(([^)]+)\)|(?:src|srcset|href)="([^"]+)"/g)) {
    const url = markdownLink ?? htmlLink
    if (!url || /^(?:https?|mailto):/.test(url)) continue
    localLinks += 1

    const [pathname, anchor] = url.split('#')
    const target = pathname ? join(dirname(file), decodeURIComponent(pathname)).replace(/\/$/, '') : file
    if (!targets.has(target) || (anchor && target.endsWith('.md') && !hasMarkdownHeading(target, anchor))) {
      problems.push(`${file} → ${url}`)
    }
  }
}

const illustrations = [...paths].filter((file) => /^\.github\/images\/.*\.(?:png|webp)$/.test(file))
await Promise.all(
  illustrations.map(async (file) => {
    await sharp(path.resolve(root, file), { animated: true }).raw().toBuffer()
  }),
)

if (problems.length > 0) throw new Error(problems.join('\n'))
console.log(
  'Checked %d READMEs, %d local references and %d illustrations.',
  readmes.length,
  localLinks,
  illustrations.length,
)
