export const SECRET_EVENT = 'portfolio:secret'
export const THEME_EVENT = 'portfolio:toggle-theme'

export function revealSecret(text, effect = null, origin = null) {
  window.dispatchEvent(new CustomEvent(SECRET_EVENT, { detail: { text, effect, origin } }))
}
