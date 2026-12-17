export const SECRET_EVENT = 'portfolio:secret'
export const THEME_EVENT = 'portfolio:toggle-theme'

/**
 * Déclenche un easter egg : une animation (facultative) et un petit message.
 * effect : 'fairy' | 'rupees' | 'notes' | 'triforce' | 'sweep' | 'hearts' | 'sparkle'
 *          | 'rain' | 'moon' | 'korok' | null
 */
export function revealSecret(text, effect = null, origin = null) {
  window.dispatchEvent(new CustomEvent(SECRET_EVENT, { detail: { text, effect, origin } }))
}
