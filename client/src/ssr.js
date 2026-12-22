import { createContext, useContext } from 'react'

export const ServerContext = createContext(null)

let clientPayload

function readClientPayload() {
  if (clientPayload === undefined) {
    const element = typeof document === 'undefined' ? null : document.getElementById('initial-data')
    try {
      clientPayload = element ? JSON.parse(element.textContent) : {}
    } catch {
      clientPayload = {}
    }
  }
  return clientPayload
}

export function useServerContext() {
  return useContext(ServerContext)
}

export function useSiteUrl() {
  const server = useContext(ServerContext)
  if (server) return server.siteUrl
  return readClientPayload().siteUrl || window.location.origin
}

export function takeInitialData(server, path) {
  if (!path) return undefined
  if (server) return server.data?.[path]
  const store = readClientPayload().data
  if (!store || !(path in store)) return undefined
  const entry = store[path]
  delete store[path]
  return entry
}
