import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { IntlProvider } from 'use-intl'

import { getLocale } from '@/paraglide/runtime'

export function renderWithQuery(children: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryDelay: 0 } } })

  function Wrapper(props: React.PropsWithChildren) {
    return (
      <IntlProvider
        locale={getLocale()}
        formats={{
          dateTime: {
            short: { year: 'numeric', month: 'short', day: 'numeric' },
            long: { dateStyle: 'medium', timeStyle: 'short' },
          },
        }}
      >
        <QueryClientProvider client={client}>{props.children}</QueryClientProvider>
      </IntlProvider>
    )
  }

  return render(children, { wrapper: Wrapper })
}
