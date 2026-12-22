import { useRouterState } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

type EventName = 'github_click' | 'instrument_interaction' | 'project_open' | 'design_visit'
type Tracker = { track: (name: EventName) => Promise<unknown> }

// Install the filter before the deferred tracker can send its first pageview.
export const analyticsFilter = `
  {
    const excluded = /^(account|admin|unsubscribe|emails|api|og|health)$/i
    const isPrivate = path => decodeURIComponent(path).split('/').some(segment => excluded.test(segment))
    let lastPage

    window.umamiBeforeSend = function (type, payload) {
      try {
        const { pathname } = new URL(payload.url, location.origin)
        if (isPrivate(pathname) || isPrivate(location.pathname)) {
          lastPage = undefined
          return null
        }

        let referrer = ''
        if (payload.referrer) {
          const source = new URL(payload.referrer, location.origin)
          if (source.origin !== location.origin) referrer = source.origin
          else if (!isPrivate(source.pathname)) referrer = source.pathname
        }

        // Rapid redirects can queue multiple pageviews for the same final URL.
        if (type === 'event' && !payload.name) {
          if (lastPage === pathname) return null
          lastPage = pathname
        }
        return { ...payload, url: pathname, referrer }
      } catch {
        return null
      }
    }
  }
`

export function trackEvent(name: EventName) {
  async function send() {
    const { umami } = globalThis as typeof globalThis & { umami?: Tracker }

    try {
      await umami?.track(name)
    } catch {
      // A blocked or unavailable tracker must not interrupt navigation.
    }
  }

  if ('umami' in globalThis) void send()
  else document.querySelector('script[data-website-id]')?.addEventListener('load', send, { once: true })
}

export function useAnalytics() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const route = useRouterState({
    select: (state) => {
      const match = state.matches.at(-1)
      if (state.status !== 'idle' || match?.status !== 'success' || match._notFound) return

      return match.routeId
    },
  })
  const previousRef = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (!route || previousRef.current === pathname) return

    previousRef.current = pathname

    if (route === '/_main/design/') trackEvent('design_visit')
    if (route === '/_main/projects/$slug') trackEvent('project_open')
  }, [pathname, route])
}
