import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  workspaces: {
    'apps/web': {
      entry: ['content-collections.ts', 'project.inlang/paraglide.config.ts', 'src/instrument.server.ts'],
    },
  },
}

export default config
