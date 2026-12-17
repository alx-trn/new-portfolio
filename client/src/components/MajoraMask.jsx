import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

// Accès discret à l'administration, déguisé en masque de Majora (Majora's Mask).
// Dessin vectoriel fait main : cœur violet, pointes, grands yeux et motifs.
// En gris au repos, il prend ses couleurs au survol ; ses yeux suivent la souris
// et un clic le fait tournoyer avant d'ouvrir l'administration.

// Pointes autour du masque : [angle en degrés, longueur, largeur]
const SPIKES = [
  [-58, 15, 5.2], [-122, 15, 5.2], // les deux grandes cornes du haut
  [-20, 9, 4], [-160, 9, 4],
  [5, 10, 4], [175, 10, 4],
  [30, 10, 4], [150, 10, 4],
  [55, 9, 3.6], [125, 9, 3.6],
  [78, 8, 3.4], [102, 8, 3.4],
  [90, 9, 3.6],
]

function spikePath([angle, length, width]) {
  // Pointe dessinée à partir du bord d'une ellipse centrée sur le masque.
  const rad = (angle * Math.PI) / 180
  const cx = 32 + Math.cos(rad) * 21
  const cy = 34 + Math.sin(rad) * 19
  const tipX = cx + Math.cos(rad) * length
  const tipY = cy + Math.sin(rad) * length
  const nx = -Math.sin(rad) * (width / 2)
  const ny = Math.cos(rad) * (width / 2)
  return `M${(cx + nx).toFixed(2)} ${(cy + ny).toFixed(2)}L${tipX.toFixed(2)} ${tipY.toFixed(2)}L${(cx - nx).toFixed(2)} ${(cy - ny).toFixed(2)}Z`
}

export default function MajoraMask() {
  const ref = useRef(null)
  const navigate = useNavigate()
  const [opening, setOpening] = useState(false)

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
        const reach = Math.min(2.2, distance / 50)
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

  const open = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate('/admin')
      return
    }
    setOpening(true)
    setTimeout(() => navigate('/admin'), 700)
  }

  return (
    <>
      <a
        href="/admin"
        onClick={open}
        className={`mask-link${opening ? ' is-opening' : ''}`}
        aria-label="Administration"
        title="Tu as rencontré un terrible destin, n’est-ce pas ?"
      >
        <svg ref={ref} className="mask" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <radialGradient id="mask-face" cx="50%" cy="38%" r="62%">
              <stop offset="0" stopColor="#a54bd0" />
              <stop offset="0.6" stopColor="#7a2aa6" />
              <stop offset="1" stopColor="#4a1466" />
            </radialGradient>
            <linearGradient id="mask-spike" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fbe7a1" />
              <stop offset="1" stopColor="#e2a54a" />
            </linearGradient>
            <radialGradient id="mask-iris" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#ffe45c" />
              <stop offset="0.75" stopColor="#f2b51f" />
              <stop offset="1" stopColor="#d9861a" />
            </radialGradient>
          </defs>

          <g className="mask__spikes">
            {SPIKES.map((spike, index) => (
              <path key={index} d={spikePath(spike)} />
            ))}
          </g>

          {/* Visage en forme de cœur */}
          <path
            className="mask__face"
            d="M32 58C19 50 9.5 41 9.5 29.5 9.5 20.6 15.8 14.6 23.4 14.6c3.8 0 6.8 1.8 8.6 4.6 1.8-2.8 4.8-4.6 8.6-4.6 7.6 0 13.9 6 13.9 14.9C54.5 41 45 50 32 58Z"
          />
          {/* Reflet */}
          <path className="mask__shine" d="M15 24c1.5-4.4 5-6.8 9-6.6-3.4 1.2-6 3.6-7.4 7.4Z" />

          {/* Motifs : losange du front, bandes zigzag sous les yeux, menton */}
          <path className="mask__mark mask__mark--red" d="M32 21.5 29.2 28 32 38.5 34.8 28Z" />
          <path className="mask__mark mask__mark--gold" d="M32 24.5 30.6 28 32 33.5 33.4 28Z" />
          <path
            className="mask__mark mask__mark--red"
            d="M13.8 36.5l3.4 3 2.6-2.4 2.8 3 2.6-2.2 2.6 3.4-2 1.8-2.2-2.4-2.6 2.2-2.8-3-2.6 2.2-2.4-2.4ZM50.2 36.5l-3.4 3-2.6-2.4-2.8 3-2.6-2.2-2.6 3.4 2 1.8 2.2-2.4 2.6 2.2 2.8-3 2.6 2.2 2.4-2.4Z"
          />
          <path
            className="mask__mark mask__mark--green"
            d="M17 44.5l2.4 1.8 2.2-1.6 2.4 2 2.2-1.4 2 2.4-1.6 1.2-1.6-1.6-2.2 1.4-2.4-2-2.2 1.6ZM47 44.5l-2.4 1.8-2.2-1.6-2.4 2-2.2-1.4-2 2.4 1.6 1.2 1.6-1.6 2.2 1.4 2.4-2 2.2 1.6Z"
          />
          <path className="mask__mark mask__mark--gold" d="M29 49.5 32 54l3-4.5-3 1.6Z" />

          {/* Yeux : contour vert, iris jaune, pupille orange qui suit la souris */}
          <g className="mask__eyes">
            <circle cx="22.6" cy="28.6" r="7.4" className="mask__eye-ring" />
            <circle cx="41.4" cy="28.6" r="7.4" className="mask__eye-ring" />
            <circle cx="22.6" cy="28.6" r="5.8" fill="url(#mask-iris)" className="mask__iris" />
            <circle cx="41.4" cy="28.6" r="5.8" fill="url(#mask-iris)" className="mask__iris" />
            <g className="mask__pupils">
              <circle cx="22.6" cy="28.6" r="2.6" />
              <circle cx="41.4" cy="28.6" r="2.6" />
            </g>
            <circle cx="20.8" cy="26.6" r="1.1" className="mask__glint" />
            <circle cx="39.6" cy="26.6" r="1.1" className="mask__glint" />
          </g>
        </svg>
      </a>
      {opening && <div className="mask-curse" aria-hidden="true" />}
    </>
  )
}
