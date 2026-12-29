import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'

import { Receiver } from '@/components/receiver'
import { RouteError } from '@/components/route-error'
import { projectSearch } from '@/features/projects/project-navigation'

import { createQueryClient } from './lib/query-client'
import { deLocalizeUrl, isExcludedByRouteStrategy, localizeUrl } from './paraglide/runtime'
import { routeTree } from './routeTree.gen'

function isInViewport(node: HTMLElement) {
  const box = node.getBoundingClientRect()
  return box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < innerHeight
}

// The featured post can also appear in the archive. Only the visible, selected
// headline should be captured, or duplicate names cancel the entire transition.
function pairPost(slug: string, includeCartridge: boolean) {
  const headlines = [...document.querySelectorAll<HTMLElement>('[data-post-headline]')].filter(
    (node) => node.dataset.postHeadline === slug && !node.closest('[aria-hidden="true"]') && isInViewport(node),
  )
  const selected = document.activeElement?.closest('[data-post-link]')
  const headline = headlines.find((node) => selected?.contains(node) || node.contains(selected ?? null)) ?? headlines[0]
  if (!headline) return

  headline.style.viewTransitionName = 'shared-headline'

  const scope = headline.closest('[data-post-feature]') ?? (headline.matches('h1') ? document : null)
  const cartridge = scope?.querySelector<HTMLElement>('[data-post-cartridge]')
  if (includeCartridge && cartridge && isInViewport(cartridge)) cartridge.style.viewTransitionName = 'shared-cartridge'

  return () => {
    headline.style.removeProperty('view-transition-name')
    cartridge?.style.removeProperty('view-transition-name')
  }
}

export function getRouter() {
  const queryClient = createQueryClient()

  let postTransition: { slug: string; cartridge: boolean; clear?: () => void } | undefined

  const router = createTanStackRouter({
    defaultViewTransition: {
      types: ({ fromLocation, toLocation }) => {
        postTransition?.clear?.()
        postTransition = undefined
        if (!fromLocation || globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) return false

        const from = fromLocation.pathname
        const to = toLocation.pathname
        // Public and admin layouts do not share a masthead.
        if (/^\/admin(?:\/|$)/.test(from) !== /^\/admin(?:\/|$)/.test(to)) return false

        if (from === to) {
          const next = projectSearch(toLocation.search)
          const previous = projectSearch(fromLocation.search)

          // Cards opt into the opening transition. History replays use the regular dialog.
          if (
            next.projectPreview ||
            !previous.projectPreview ||
            typeof previous.shared !== 'number' ||
            !document.querySelector('[data-project-preview][data-shared]')
          ) {
            return false
          }

          return ['project', `slot-${previous.shared}`]
        }

        const project = /^\/projects\/([^/]+)$/.exec(to.startsWith('/projects/') ? to : from)?.[1]
        if (project) return ['detail']

        const slug = /^\/blog\/([^/]+)$/.exec(from.startsWith('/blog/') ? from : to)?.[1]
        if (slug && [from, to].some((path) => path === '/' || path === '/blog')) {
          const cartridge = from === '/blog' || to === '/blog'
          const post = { slug, cartridge, clear: pairPost(slug, cartridge) }
          postTransition = post

          // A cancelled snapshot may never dispatch onRendered.
          const release = () => {
            if (postTransition !== post) return

            post.clear?.()
            postTransition = undefined
          }
          const transition = document.activeViewTransition
          async function releaseAfterTransition(active: ViewTransition) {
            try {
              await active.finished
            } catch {
              // A cancelled navigation can skip the rendered event.
            } finally {
              release()
            }
          }

          if (transition) void releaseAfterTransition(transition)
          else globalThis.setTimeout(release, 1000)
        }
        return ['page']
      },
    },
    routeTree,
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: () => <Receiver />,
    unmaskOnReload: true,
    scrollRestoration: true,
    scrollRestorationBehavior: 'instant',
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    context: { queryClient },
    rewrite: {
      input: ({ url }) => {
        const canonical = deLocalizeUrl(url)

        // The design page has no search state. Keep legacy parameters intact
        // instead of serializing repeated keys as a JSON array on the next hop.
        if (canonical.pathname === '/design' && canonical.search) {
          canonical.search = new URLSearchParams({ designQuery: canonical.search }).toString()
        }

        return isExcludedByRouteStrategy(canonical.href) ? url : canonical
      },
      output: ({ url }) => {
        if (url.pathname === '/design') {
          const query = url.searchParams.get('designQuery')
          if (query?.startsWith('?')) url.search = query
        }

        return isExcludedByRouteStrategy(url.href) ? url : localizeUrl(url)
      },
    },
  })

  router.subscribe('onRendered', async () => {
    const post = postTransition
    postTransition = undefined
    post?.clear?.()
    const cleanup = post && pairPost(post.slug, post.cartridge)

    const transition = document.activeViewTransition
    if (!transition) {
      if (cleanup) globalThis.setTimeout(cleanup, 400)
      return
    }

    try {
      await transition.ready
      if (cleanup) await transition.finished
    } catch (error) {
      // A second navigation can cancel snapshot capture before the first animation starts.
      if (error instanceof DOMException && ['AbortError', 'InvalidStateError'].includes(error.name)) return
      console.warn('View transition failed', error)
    } finally {
      cleanup?.()
    }
  })

  setupRouterSsrQueryIntegration({ router, queryClient })

  return router
}
