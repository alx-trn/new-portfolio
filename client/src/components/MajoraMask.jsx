import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

// Accès discret à l'administration, déguisé en masque (clin d'œil à Majora's Mask).
// Dessin original et simplifié : un cœur à pointes avec deux grands yeux
// qui suivent la souris. Gris au repos, il prend ses couleurs au survol.
export default function MajoraMask() {
  const ref = useRef(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return undefined
    let frame = 0
    const look = (event) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const svg = ref.current
        if (!svg) return
        const box = svg.getBoundingClientRect()
        const dx = event.clientX - (box.left + box.width / 2)
        const dy = event.clientY - (box.top + box.height / 2)
        const distance = Math.hypot(dx, dy) || 1
        // Les pupilles se déplacent d'au plus 1,6 unité vers le curseur.
        const reach = Math.min(1.6, distance / 60)
        svg.style.setProperty('--px', `${((dx / distance) * reach).toFixed(2)}px`)
        svg.style.setProperty('--py', `${((dy / distance) * reach).toFixed(2)}px`)
      })
    }
    window.addEventListener('pointermove', look, { passive: true })
    return () => {
      window.removeEventListener('pointermove', look)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <Link
      to="/admin"
      className="mask-link"
      aria-label="Administration"
      title="Tu as rencontré un terrible destin, n’est-ce pas ?"
    >
      <svg ref={ref} className="mask" viewBox="0 0 32 32" aria-hidden="true">
        {/* Pointes autour du masque */}
        <g className="mask__spikes">
          <path d="M8 6 6.5 0.8 10.5 4.6Z" />
          <path d="M24 6 25.5 0.8 21.5 4.6Z" />
          <path d="M3.2 11 0.4 8.4 4.6 8.8Z" />
          <path d="M28.8 11 31.6 8.4 27.4 8.8Z" />
          <path d="M3.6 17 0.6 19.4 4.4 19.8Z" />
          <path d="M28.4 17 31.4 19.4 27.6 19.8Z" />
          <path d="M16 31.6 14.4 28.6 17.6 28.6Z" />
        </g>
        {/* Visage en forme de cœur */}
        <path
          className="mask__face"
          d="M16 29C9 24.6 3.8 19.6 3.8 13.2 3.8 8.6 7.2 5.6 11 5.6c2.3 0 4 1.2 5 2.8 1-1.6 2.7-2.8 5-2.8 3.8 0 7.2 3 7.2 7.6 0 6.4-5.2 11.4-12.2 15.8Z"
        />
        {/* Motifs */}
        <path className="mask__pattern" d="M16 12.2 14.6 16 16 20.4 17.4 16Z" />
        <path className="mask__pattern" d="M8.4 21.4c1.6.4 3 .2 4.4-.6M23.6 21.4c-1.6.4-3 .2-4.4-.6" />
        {/* Yeux */}
        <g className="mask__eyes">
          <circle cx="10.6" cy="13.4" r="3.4" className="mask__eye" />
          <circle cx="21.4" cy="13.4" r="3.4" className="mask__eye" />
          <circle cx="10.6" cy="13.4" r="1.6" className="mask__pupil" />
          <circle cx="21.4" cy="13.4" r="1.6" className="mask__pupil" />
        </g>
      </svg>
    </Link>
  )
}
