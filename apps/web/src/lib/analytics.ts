import { useRouterState } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

type EventName = 'github_click' | 'instrument_interaction' | 'project_open' | 'design_visit'
type Payload = Record<string, unknown>
type Tracker = { track: (build: (defaults: Payload) => Payload) => Promise<unknown> }

const sources = new Set(['x', 'threads', 'instagram', 'youtube', 'tiktok', 'linkedin'])
const placements = new Set([
  'd0_reveal',
  'd1_projection',
  'd2_harbour',
  'd5_dial',
  'd7_week_one',
  'd9_controls',
  'd11_cassette',
  'd14_retrospective',
])

function getCampaign() {
  const query = new URLSearchParams(location.search)
  const source = query.get('utm_source')
  const content = query.get('utm_content')

  if (
    !source ||
    !sources.has(source) ||
    !content ||
    !placements.has(content) ||
    query.get('utm_medium') !== 'organic_social' ||
    query.get('utm_campaign') !== 'nl01_launch'
  )
    return

  return { utm_source: source, utm_medium: 'organic_social', utm_campaign: 'nl01_launch', utm_content: content }
}

// Keep attribution in this document only. Never forward arbitrary search parameters or fragments.
let campaign: ReturnType<typeof getCampaign>
let page: { url: string; referrer: string } | undefined

export function trackEvent(name?: EventName) {
  if (!page) return

  const payload = { ...page, title: document.title, ...(name && { name, data: campaign }) }

  async function send() {
    const { umami } = globalThis as typeof globalThis & { umami?: Tracker }

    try {
      await umami?.track((defaults) => ({ ...defaults, ...payload }))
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
    if (
      !route ||
      (!('umami' in globalThis) && !document.querySelector('script[data-website-id]')) ||
      previousRef.current === pathname
    )
      return

    const last = previousRef.current
    previousRef.current = pathname

    if (!route.startsWith('/_main/') || route.startsWith('/_main/account') || route === '/_main/unsubscribe') {
      page = undefined
      return
    }

    const landing = !last && getCampaign()
    if (landing) campaign = landing

    const referrer = last ? page?.url.split('?')[0] : document.referrer && new URL(document.referrer).origin
    const url = landing ? `${location.pathname}?${new URLSearchParams(landing).toString()}` : location.pathname
    page = { url, referrer: referrer ?? '' }
    trackEvent()

    if (route === '/_main/design/') trackEvent('design_visit')
    if (route === '/_main/projects/$slug') trackEvent('project_open')
  }, [pathname, route])
}
