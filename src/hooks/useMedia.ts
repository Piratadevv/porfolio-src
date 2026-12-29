import { useSyncExternalStore } from 'react'

export function useMedia(query: string) {
  const media = window.matchMedia(query)
  return useSyncExternalStore(
    (notify) => {
      media.addEventListener('change', notify)
      return () => media.removeEventListener('change', notify)
    },
    () => media.matches,
  )
}

export const useCalmPointer = () =>
  useMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
