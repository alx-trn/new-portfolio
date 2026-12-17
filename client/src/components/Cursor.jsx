import { useEffect, useRef } from 'react'

/**
 * Anneau qui suit le curseur avec un léger retard (ordinateur uniquement).
 * Il grossit sur les liens et les boutons, et disparaît sur les champs de saisie.
 * Le curseur normal reste visible : l'anneau ne fait que l'accompagner.
 */
export default function Cursor() {
  const ref = useRef(null)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ring = ref.current
    if (!fine || reduced || !ring) return undefined

    let x = -100
    let y = -100
    let ringX = x
    let ringY = y
    let frame = 0

    const tick = () => {
      // Interpolation : l'anneau rattrape le curseur à 18 % par image
      ringX += (x - ringX) * 0.18
      ringY += (y - ringY) * 0.18
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`
      frame = requestAnimationFrame(tick)
    }

    const move = (event) => {
      x = event.clientX
      y = event.clientY
      const target = event.target
      ring.classList.toggle('is-link', Boolean(target.closest?.('a, button, [role="button"], .skills__group li, .intro__name')))
      ring.classList.toggle('is-text', Boolean(target.closest?.('input, textarea, select')))
      ring.classList.add('is-visible')
    }
    const leave = () => ring.classList.remove('is-visible')
    const down = () => ring.classList.add('is-down')
    const up = () => ring.classList.remove('is-down')

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  return (
    <div className="cursor-ring" ref={ref} aria-hidden="true">
      <span />
    </div>
  )
}
