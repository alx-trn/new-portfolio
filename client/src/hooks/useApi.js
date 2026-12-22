import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, api } from '../api/client.js'
import { takeInitialData, useServerContext } from '../ssr.js'

function initialState(entry) {
  if (entry?.data) return { data: entry.data, error: null, loading: false }
  if (entry?.error) return { data: null, error: new ApiError(entry.error.status, entry.error.message), loading: false }
  return { data: null, error: null, loading: true }
}

export function useApi(path) {
  const server = useServerContext()
  const [state, setState] = useState(() => initialState(takeInitialData(server, path)))
  const [version, setVersion] = useState(0)
  const primed = useRef(!state.loading)

  useEffect(() => {
    if (!path) return undefined
    if (primed.current) {
      primed.current = false
      return undefined
    }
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
