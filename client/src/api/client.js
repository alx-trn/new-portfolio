export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details ?? {}
  }
}

/**
 * Appelle l'API Node.js. Les objets sont envoyés en JSON, les FormData tels quels.
 * Les cookies de session sont envoyés automatiquement (même origine).
 */
export async function api(path, { method = 'GET', body, signal } = {}) {
  const options = { method, signal, credentials: 'same-origin', headers: {} }

  if (body instanceof FormData) {
    options.body = body
  } else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  const response = await fetch(`/api${path}`, options)
  if (response.status === 204) return null

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(response.status, data?.error ?? `Erreur HTTP ${response.status}`, data?.details)
  }
  return data
}
