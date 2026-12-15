export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

export const notFound = (what = 'Ressource') => new HttpError(404, `${what} introuvable.`)

/** Convertit un paramètre de route en identifiant entier positif. */
export function parseId(value) {
  const id = Number(value)
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'Identifiant invalide.')
  }
  return id
}
