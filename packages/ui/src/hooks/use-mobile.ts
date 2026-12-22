import { useCallback, useSyncExternalStore } from 'react'

const MOBILE_QUERY = '(width < 768px)'

export function useIsMobile(query = MOBILE_QUERY, serverValue = false) {
  const subscribe = useCallback(
    (listener: () => void) => {
      const media = globalThis.matchMedia(query)
      media.addEventListener('change', listener)
      return () => {
        media.removeEventListener('change', listener)
      }
    },
    [query],
  )

  return useSyncExternalStore(
    subscribe,
    () => globalThis.matchMedia(query).matches,
    () => serverValue,
  )
}
