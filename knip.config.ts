import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  workspaces: {
    'apps/web': {
      // Playwright reads the web workspace environment, which is unavailable at the repository root.
      playwright: false,
      entry: [
        'content-collections.ts',
        'content/{blog,pages,projects}/**/*.mdx',
        'project.inlang/paraglide.config.ts',
        'src/instrument.server.ts',
        'playwright*.config.ts',
        'src/tests/e2e/**/*.{test,setup,teardown}.ts',
        'src/tests/e2e/global-setup.ts',
        'src/tests/e2e/oauth-provider.ts',
      ],
    },
  },
}

export default config
