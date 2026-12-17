import { useEffect, useRef, useState } from 'react'

// Petits clins d'œil à The Legend of Zelda, volontairement discrets :
// - le code Konami (↑ ↑ ↓ ↓ ← → ← → B A) ;
// - la Triforce cachée dans le pied de page ;
// - un message dans la console du navigateur.

const SECRET_EVENT = 'portfolio:secret'
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']

/** Affiche un message « secret trouvé » (utilisable depuis n'importe quel composant). */
export function revealSecret(text) {
  window.dispatchEvent(new CustomEvent(SECRET_EVENT, { detail: text }))
}

export default function Secrets() {
  const [message, setMessage] = useState(null)
  const timer = useRef(null)

  useEffect(() => {
    if (!window.__portfolioListen) {
      window.__portfolioListen = true
      console.info('%cHey ! Listen !', 'font-weight:600;color:#7d5ab5', '\nTu fouilles le code ? Essaie ↑ ↑ ↓ ↓ ← → ← → B A sur la page.')
    }

    const show = (event) => {
      clearTimeout(timer.current)
      setMessage({ text: event.detail, key: Date.now() })
      timer.current = setTimeout(() => setMessage(null), 4200)
    }

    let progress = 0
    const onKey = (event) => {
      if (event.target.closest?.('input, textarea, select')) return
      const key = event.key.toLowerCase()
      progress = key === KONAMI[progress] ? progress + 1 : key === KONAMI[0] ? 1 : 0
      if (progress === KONAMI.length) {
        progress = 0
        revealSecret('C’est dangereux d’y aller seul ! Prends ceci : le formulaire de contact.')
      }
    }

    window.addEventListener(SECRET_EVENT, show)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener(SECRET_EVENT, show)
      window.removeEventListener('keydown', onKey)
      clearTimeout(timer.current)
    }
  }, [])

  if (!message) return null

  return (
    <div className="secret-toast" role="status" key={message.key}>
      <span className="secret-toast__label">secret trouvé</span>
      <p>{message.text}</p>
    </div>
  )
}

/** Triforce minuscule : les triangles s'allument au survol, un clic révèle un message. */
export function Triforce() {
  return (
    <button
      type="button"
      className="triforce"
      onClick={() => revealSecret('Courage, sagesse et force… et un peu de café.')}
      aria-label="Petit secret"
    >
      <svg viewBox="0 0 24 21" aria-hidden="true">
        <path d="M12 0 18 10.5H6Z" />
        <path d="M6 10.5 12 21H0Z" />
        <path d="M18 10.5 24 21H12Z" />
      </svg>
    </button>
  )
}
