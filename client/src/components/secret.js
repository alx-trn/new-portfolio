export const SECRET_EVENT = 'portfolio:secret'

/**
 * Déclenche un easter egg : une animation (facultative) et un petit message.
 * effect : 'fairy' | 'rupees' | 'notes' | 'triforce' | 'sweep' | 'hearts' | null
 */
export function revealSecret(text, effect = null, origin = null) {
  window.dispatchEvent(new CustomEvent(SECRET_EVENT, { detail: { text, effect, origin } }))
}
