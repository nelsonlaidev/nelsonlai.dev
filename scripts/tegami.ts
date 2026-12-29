import { tegami } from 'tegami'
import { runCli } from 'tegami/cli'
import { github } from 'tegami/plugins/github'

const paper = tegami({
  plugins: [
    github({
      repo: 'nelsonlaidev/nelsonlai.dev',
      versionPr: {
        create() {
          const version = this.graph.get('npm:@nelsonlaidev/ui')?.version
          return { title: version ? `chore: release ${version}` : 'chore: release' }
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
