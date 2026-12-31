import { TanStackDevtools } from '@tanstack/react-devtools'
import { createFileRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { createServerFn } from '@tanstack/react-start'
import { SearchProvider } from 'fumadocs-ui/contexts/search'

import { SearchDialog } from '@/components/search-dialog'
import { pages, source } from '@/features/pages/source.server'

const getPages = createServerFn({ method: 'GET' }).handler(async () => ({
  pages,
  tree: await source.serializePageTree(source.getPageTree()),
}))

export const Route = createFileRoute('/_docs')({
  loader: async () => getPages(),
  staleTime: Infinity,
  component: DocsLayout,
})

function DocsLayout() {
  return (
    <SearchProvider
      SearchDialog={SearchDialog}
      hotKey={[
        {
          key: (event) =>
            (event.metaKey || event.ctrlKey) &&
            !document.querySelector('[role="dialog"], [role="alertdialog"], [aria-modal="true"]'),
          display: '⌘',
        },
        { key: 'k', display: 'K' },
      ]}
    >
      <Outlet />
      <TanStackDevtools plugins={[{ name: 'TanStack Router', render: <TanStackRouterDevtoolsPanel /> }]} />
    </SearchProvider>
  )
}
