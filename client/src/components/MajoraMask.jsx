import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

// Accès discret à l'administration, déguisé en masque de Majora (Majora's Mask).
// Dessin vectoriel fait main : cœur indigo bordé d'orange, zone rouge, grands
// yeux orange à iris vert, cornes jaunes et pointes aux couleurs de l'arc-en-ciel.
// En gris au repos, il prend ses couleurs au survol ; ses yeux suivent la souris
// et un clic le fait tournoyer avant d'ouvrir l'administration.

// Pointes autour du masque : [x, y de la base, angle en degrés, longueur, largeur, couleur]
// Les deux grandes cornes jaunes en haut, puis des pointes qui passent
// du jaune à l'orange, au rouge, au vert et au bleu en descendant.
const SPIKES = [
  [21.5, 16, -100, 15, 8, 'yellow'],
  [42.5, 16, -80, 15, 8, 'yellow'],
  [10.5, 28, 185, 11, 7.6, 'yellow'],
  [53.5, 28, -5, 11, 7.6, 'yellow'],
  [11.5, 37.5, 160, 11, 7.4, 'orange'],
  [52.5, 37.5, 20, 11, 7.4, 'orange'],
  [16, 45.5, 135, 10, 7, 'green'],
  [48, 45.5, 45, 10, 7, 'green'],
  [23, 51.5, 112, 9, 6.6, 'blue'],
  [41, 51.5, 68, 9, 6.6, 'blue'],
]

function spikePath([x, y, angle, length, width]) {
  const rad = (angle * Math.PI) / 180
  const tipX = x + Math.cos(rad) * length
  const tipY = y + Math.sin(rad) * length
  const nx = -Math.sin(rad) * (width / 2)
  const ny = Math.cos(rad) * (width / 2)
  return `M${(x + nx).toFixed(2)} ${(y + ny).toFixed(2)}Q${(x + Math.cos(rad) * length * 0.55 + nx * 0.3).toFixed(2)} ${(y + Math.sin(rad) * length * 0.55 + ny * 0.3).toFixed(2)} ${tipX.toFixed(2)} ${tipY.toFixed(2)}Q${(x + Math.cos(rad) * length * 0.55 - nx * 0.3).toFixed(2)} ${(y + Math.sin(rad) * length * 0.55 - ny * 0.3).toFixed(2)} ${(x - nx).toFixed(2)} ${(y - ny).toFixed(2)}Z`
}

export default function MajoraMask({ variant }) {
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
        className={`mask-link${variant ? ` mask-link--${variant}` : ''}${opening ? ' is-opening' : ''}`}
        aria-label="Administration"
        title="Tu as rencontré un terrible destin, n’est-ce pas ?"
      >
        <svg ref={ref} className="mask" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            {[
              ['yellow', '#fff7a8', '#f2c21b'],
              ['orange', '#ffd36b', '#e2541b'],
              ['green', '#c8ff7a', '#1f9e3a'],
              ['blue', '#9ff4ff', '#1d6fd1'],
            ].map(([name, tip, base]) => (
              <linearGradient key={name} id={`mask-spike-${name}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={base} />
                <stop offset="1" stopColor={tip} />
              </linearGradient>
            ))}
            <radialGradient id="mask-face" cx="50%" cy="30%" r="70%">
              <stop offset="0" stopColor="#4a3f9a" />
              <stop offset="1" stopColor="#221a52" />
            </radialGradient>
            <radialGradient id="mask-red" cx="50%" cy="40%" r="65%">
              <stop offset="0" stopColor="#d2321f" />
              <stop offset="1" stopColor="#7c1010" />
            </radialGradient>
            <radialGradient id="mask-eye" cx="42%" cy="38%" r="60%">
              <stop offset="0" stopColor="#ffd23a" />
              <stop offset="0.45" stopColor="#ff8a1c" />
              <stop offset="1" stopColor="#c8150e" />
            </radialGradient>
            <radialGradient id="mask-iris" cx="45%" cy="40%" r="60%">
              <stop offset="0" stopColor="#c8ff4a" />
              <stop offset="1" stopColor="#1c9b14" />
            </radialGradient>
          </defs>

          {/* Pointes et cornes */}
          <g className="mask__spikes">
            {SPIKES.map((spike) => (
              <path key={`${spike[0]}-${spike[1]}`} d={spikePath(spike)} fill={`url(#mask-spike-${spike[5]})`} />
            ))}
          </g>

          {/* Visage indigo en forme de cœur, bordé d'orange en haut */}
          <path
            className="mask__face"
            d="M32 58C20 51 9 41.5 9 29.5 9 20.5 15.2 14.2 22.6 14.2c4.3 0 7.4 2 9.4 4.9 2-2.9 5.1-4.9 9.4-4.9C48.8 14.2 55 20.5 55 29.5 55 41.5 44 51 32 58Z"
          />
          <path
            className="mask__rim"
            d="M11.4 25.5c1.2-6.2 5.6-9.6 11.2-9.6 4 0 7 1.9 9.4 5.2 2.4-3.3 5.4-5.2 9.4-5.2 5.6 0 10 3.4 11.2 9.6"
          />
          {/* Motifs jaunes du front */}
          <g className="mask__glyphs">
            <ellipse cx="17.6" cy="22.6" rx="1.7" ry="1" />
            <ellipse cx="21.4" cy="21.6" rx="1.7" ry="1" />
            <path d="M24.6 21.2l1.4 1.4 1.4-1.4 1.2 1.2" />
            <ellipse cx="46.4" cy="22.6" rx="1.7" ry="1" />
            <ellipse cx="42.6" cy="21.6" rx="1.7" ry="1" />
            <path d="M39.4 21.2l-1.4 1.4-1.4-1.4-1.2 1.2" />
          </g>

          {/* Grande zone rouge autour des yeux et du bas du visage */}
          <path
            className="mask__red"
            d="M13.4 31.6C13.4 26.4 17.2 23.6 21.8 23.6c4.2 0 7.6 2.2 10.2 5.4 2.6-3.2 6-5.4 10.2-5.4 4.6 0 8.4 2.8 8.4 8 0 9.4-8 17.2-18.6 23-10.6-5.8-18.6-13.6-18.6-23Z"
          />
          {/* Arête centrale en V et lignes des joues */}
          <path className="mask__lines" d="M26.4 33.8 32 45.2l5.6-11.4M32 29.4v5.2M17.6 43.4c3 .6 5.6 2 7.4 4.6M46.4 43.4c-3 .6-5.6 2-7.4 4.6" />
          <g className="mask__dots">
            <circle cx="30.6" cy="36.4" r="0.6" />
            <circle cx="33.4" cy="36.4" r="0.6" />
            <circle cx="32" cy="48.6" r="0.6" />
            <circle cx="30.6" cy="50.8" r="0.6" />
            <circle cx="33.4" cy="50.8" r="0.6" />
          </g>

          {/* Yeux : globes orange-rouge, iris vert et pupille noire qui suivent la souris */}
          <g className="mask__eyes">
            <circle cx="23.2" cy="32.4" r="7.6" fill="url(#mask-eye)" className="mask__eyeball" />
            <circle cx="40.8" cy="32.4" r="7.6" fill="url(#mask-eye)" className="mask__eyeball" />
            <g className="mask__pupils">
              <circle cx="23.2" cy="32.4" r="2.8" fill="url(#mask-iris)" />
              <circle cx="40.8" cy="32.4" r="2.8" fill="url(#mask-iris)" />
              <circle cx="23.2" cy="32.4" r="1.1" className="mask__pupil" />
              <circle cx="40.8" cy="32.4" r="1.1" className="mask__pupil" />
            </g>
            <ellipse cx="20.8" cy="29.4" rx="2" ry="1.2" className="mask__glint" />
            <ellipse cx="38.4" cy="29.4" rx="2" ry="1.2" className="mask__glint" />
          </g>
        </svg>
      </a>
      {opening && <div className="mask-curse" aria-hidden="true" />}
    </>
  )
}
