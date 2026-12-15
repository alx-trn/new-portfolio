import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client.js'

/** Charge `path` au montage et à chaque changement ; `reload()` relance la requête. */
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!path) return undefined
    const controller = new AbortController()
    setState((previous) => ({ ...previous, loading: true, error: null }))

    api(path, { signal: controller.signal })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ data: null, error, loading: false })
      })

    return () => controller.abort()
  }, [path, version])

  const reload = useCallback(() => setVersion((value) => value + 1), [])
  const setData = useCallback((update) => {
    setState((previous) => ({
      ...previous,
      data: typeof update === 'function' ? update(previous.data) : update,
    }))
  }, [])

  return { ...state, reload, setData }
}
