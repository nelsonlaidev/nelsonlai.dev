import { spawnSync } from 'node:child_process'
import path from 'node:path'

export const iconsDir = path.resolve(import.meta.dirname, '../icons')

export function resolveCommitSha(cwd: string) {
  const sha = process.env.GIT_COMMIT_SHA?.trim()
  if (sha) return sha

  // Git is supplied by the developer's toolchain and has no fixed installation path.
  // oxlint-disable-next-line sonarjs/no-os-command-from-path
  const git = spawnSync('git', ['rev-parse', '--verify', 'HEAD'], { cwd, encoding: 'utf-8' })
  return git.status === 0 ? git.stdout.trim() : undefined
}
