export const SECRET_EVENT = 'portfolio:secret'

/** Affiche un message « secret trouvé » (utilisable depuis n'importe quel composant). */
export function revealSecret(text) {
  window.dispatchEvent(new CustomEvent(SECRET_EVENT, { detail: text }))
}
