import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'

export function renderWithQuery(children: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryDelay: 0 } } })

  function Wrapper(props: React.PropsWithChildren) {
    return <QueryClientProvider client={client}>{props.children}</QueryClientProvider>
  }

  return render(children, { wrapper: Wrapper })
}
