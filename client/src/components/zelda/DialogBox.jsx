import { useEffect, useState } from 'react'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Boîte de dialogue de jeu : le texte s'écrit lettre par lettre. */
export default function DialogBox({ speaker, text, speed = 28 }) {
  const [count, setCount] = useState(() => (reducedMotion() ? text.length : 0))

  useEffect(() => {
    if (count >= text.length) return undefined
    const timer = setTimeout(() => setCount((value) => value + 1), speed)
    return () => clearTimeout(timer)
  }, [count, text, speed])

  const done = count >= text.length

  return (
    <div className={`dialog-box${done ? ' is-done' : ''}`}>
      {speaker && <span className="dialog-box__speaker">{speaker}</span>}
      {/* Le texte complet est lu par les lecteurs d'écran ; l'animation est décorative. */}
      <p aria-label={text}>
        <span aria-hidden="true">{text.slice(0, count)}</span>
      </p>
      <span className="dialog-box__next" aria-hidden="true" />
      {!done && (
        <button type="button" className="visually-hidden" onClick={() => setCount(text.length)}>
          Afficher tout le texte
        </button>
      )}
    </div>
  )
}
