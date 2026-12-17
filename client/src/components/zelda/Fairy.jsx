import { useEffect, useRef, useState } from 'react'

const PHRASES = ['Hé ! Écoute !', 'Par ici !', 'Regarde !']
/**
 * Fée compagnon : suit le curseur en douceur, laisse une traînée d'étincelles
 * et s'exclame quand on survole un lien ou un bouton.
 * Désactivée sur écrans tactiles et si l'utilisateur limite les animations.
 */
export default function Fairy() {
  const ref = useRef(null)
  const [bubble, setBubble] = useState(null)

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || reduced) return undefined

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 3 }
    const position = { ...target }
    let frame
    let lastTrail = 0
    let hideTimer
    let lastInteractive = null

    const onMove = (event) => {
      target.x = event.clientX + 26
      target.y = event.clientY - 22

      const interactive = event.target.closest?.('a, button')
      if (interactive && interactive !== lastInteractive) {
        setBubble(PHRASES[Math.floor(Math.random() * PHRASES.length)])
        clearTimeout(hideTimer)
        hideTimer = setTimeout(() => setBubble(null), 1400)
      }
      lastInteractive = interactive
    }

    const tick = (now) => {
      position.x += (target.x - position.x) * 0.12
      position.y += (target.y - position.y) * 0.12
      const hover = Math.sin(now / 300) * 4
      if (ref.current) {
        ref.current.style.transform = `translate3d(${position.x}px, ${position.y + hover}px, 0)`
      }
      // Étincelle tous les ~70 ms quand la fée se déplace
      const moving = Math.abs(target.x - position.x) + Math.abs(target.y - position.y) > 8
      if (moving && now - lastTrail > 70) {
        lastTrail = now
        const spark = document.createElement('span')
        spark.className = 'fairy__trail'
        spark.style.left = `${position.x}px`
        spark.style.top = `${position.y + hover}px`
        document.body.appendChild(spark)
        setTimeout(() => spark.remove(), 800)
      }
      frame = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    frame = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
      clearTimeout(hideTimer)
    }
  }, [])

  return (
    <div className="fairy" ref={ref} aria-hidden="true">
      <span className="fairy__wing fairy__wing--left" />
      <span className="fairy__wing fairy__wing--right" />
      <span className="fairy__body" />
      <span className={`fairy__bubble${bubble ? ' is-visible' : ''}`}>{bubble ?? PHRASES[0]}</span>
    </div>
  )
}
