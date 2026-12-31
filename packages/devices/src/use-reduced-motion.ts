import { useSyncExternalStore } from 'react'

const motion =
  typeof globalThis.matchMedia === 'function' ? globalThis.matchMedia('(prefers-reduced-motion: reduce)') : undefined

function subscribe(onStoreChange: () => void) {
  motion?.addEventListener('change', onStoreChange)

  return () => {
    motion?.removeEventListener('change', onStoreChange)
  }
}

function getSnapshot() {
  return motion?.matches ?? true
}

function getServerSnapshot() {
  return true
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
