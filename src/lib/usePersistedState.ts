import { useEffect, useRef, useState } from 'react'

/**
 * useState that mirrors its value to localStorage, so state survives
 * component unmounts (tab switches) and full page refreshes.
 */
export function usePersistedState<T>(key: string, initial: T) {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw !== null ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })

  // avoid writing the very first render back unnecessarily is fine either way
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
    }
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {
      /* storage full / unavailable — ignore, keep in-memory */
    }
  }, [key, state])

  return [state, setState] as const
}
