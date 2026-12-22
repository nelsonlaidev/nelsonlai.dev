import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  workspaces: {
    'apps/web': {
      // The Tailwind lint plugin resolves the compiler from its web workspace directory.
      ignoreDependencies: ['tailwindcss'],
      entry: [
        'content-collections.ts',
        'project.inlang/paraglide.config.ts',
        'src/client.tsx',
        'src/instrument.server.ts',
      ],
    },
  },
}

export default config
