import path from 'node:path'

import { tegami } from 'tegami'
import { runCli } from 'tegami/cli'
import { github } from 'tegami/plugins/github'

const paper = tegami({
  cwd: path.resolve(import.meta.dirname, '../../..'),
  plugins: [
    github({
      repo: 'nelsonlaidev/nelsonlai.dev',
      versionPr: {
        create() {
          return { title: 'chore: release packages' }
        },
        commit({ type }) {
          return { title: type === 'version-packages' ? 'chore: version package' : 'chore: update publish lockfile' }
        },
      },
    }),
  ],
  npm: {
    client: 'pnpm',
    trustedPublish: { provider: 'github', workflow: 'publish.yml' },
  },
})

await runCli(paper)
