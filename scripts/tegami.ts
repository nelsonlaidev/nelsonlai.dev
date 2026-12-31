import { tegami } from 'tegami'
import { runCli } from 'tegami/cli'
import { github } from 'tegami/plugins/github'

const paper = tegami({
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
