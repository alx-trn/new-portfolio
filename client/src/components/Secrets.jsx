import { useEffect, useRef, useState } from 'react'
import { revealSecret, SECRET_EVENT } from './secret.js'

// Petits clins d'œil à The Legend of Zelda, volontairement discrets.
// Ils ne se déclenchent que sous certaines conditions :
//  - commandes tapées au clavier : ↑ ↑ ↓ ↓ ← → ← → B A, « zelda », « rubis », « ocarina » ;
//  - survol : les lettres du nom sautillent, la Triforce du pied de page s'allume ;
//  - clics : 5 clics rapides sur le monogramme, un clic sur la Triforce ;
//  - absence de clic : après 45 s sans aucun clic, une fée passe dire bonjour.

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']
const WORDS = {
  zelda: ['Un éclair d’épée traverse la page… Le héros est passé par ici.', 'sweep'],
  rubis: ['Une pluie de rubis ! Ta bourse déborde.', 'rupees'],
  ocarina: ['♪ Une mélodie d’ocarina résonne dans le portfolio…', 'notes'],
}
const IDLE_DELAY = 45_000
const EFFECT_DURATION = 3200

const random = (min, max) => min + Math.random() * (max - min)
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Génère les particules d'un effet (positions et délais aléatoires). */
function makeParticles(effect, origin) {
  const count = { rupees: 26, notes: 16, triforce: 18, hearts: 12 }[effect] ?? 0
  return Array.from({ length: count }, (_, index) => ({
    id: index,
    x: origin ? origin.x : random(2, 98),
    y: origin ? origin.y : 0,
    dx: random(-120, 120),
    delay: random(0, effect === 'hearts' ? 0.15 : 1.2),
    rotate: random(-180, 180),
    scale: random(0.7, 1.25),
    variant: index % 3,
  }))
}

export default function Secrets() {
  const [message, setMessage] = useState(null)
  const [effects, setEffects] = useState([])
  const toastTimer = useRef(null)

  useEffect(() => {
    if (!window.__portfolioListen) {
      window.__portfolioListen = true
      console.info(
        '%cHey ! Listen !',
        'font-weight:700;background:linear-gradient(90deg,#7f5ae0,#e2709f);color:#fff;padding:2px 8px;border-radius:6px',
        '\nTu fouilles le code ? Essaie de taper « zelda », « rubis » ou « ocarina » sur la page… ou ↑ ↑ ↓ ↓ ← → ← → B A.',
      )
    }

    const show = (event) => {
      const { text, effect, origin } = event.detail
      clearTimeout(toastTimer.current)
      setMessage({ text, key: Date.now() })
      toastTimer.current = setTimeout(() => setMessage(null), 4200)

      if (effect && !reducedMotion()) {
        const id = `${effect}-${Date.now()}`
        setEffects((list) => [...list, { id, effect, particles: makeParticles(effect, origin) }])
        setTimeout(() => setEffects((list) => list.filter((item) => item.id !== id)), EFFECT_DURATION + 1400)
      }
    }

    // Commandes tapées au clavier (hors champs de formulaire)
    let konami = 0
    let typed = ''
    const onKey = (event) => {
      if (event.target.closest?.('input, textarea, select, [contenteditable]')) return
      const key = event.key.toLowerCase()

      konami = key === KONAMI[konami] ? konami + 1 : key === KONAMI[0] ? 1 : 0
      if (konami === KONAMI.length) {
        konami = 0
        revealSecret('C’est dangereux d’y aller seul ! Prends cette fée avec toi.', 'fairy')
        return
      }

      if (key.length === 1) {
        typed = (typed + key).slice(-12)
        const word = Object.keys(WORDS).find((candidate) => typed.endsWith(candidate))
        if (word) {
          typed = ''
          revealSecret(...WORDS[word])
        }
      }
    }

    // Aucun clic pendant 45 s : une fée vient dire « Hey ! Listen ! » (une fois par visite)
    let idleTimer = null
    const armIdle = () => {
      clearTimeout(idleTimer)
      if (sessionStorage.getItem('portfolio-fairy-seen')) return
      idleTimer = setTimeout(() => {
        sessionStorage.setItem('portfolio-fairy-seen', '1')
        revealSecret('Hey ! Listen ! Tu n’as pas cliqué depuis un moment… Les projets t’attendent.', 'fairy')
      }, IDLE_DELAY)
    }
    armIdle()

    window.addEventListener(SECRET_EVENT, show)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', armIdle)
    return () => {
      window.removeEventListener(SECRET_EVENT, show)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', armIdle)
      clearTimeout(toastTimer.current)
      clearTimeout(idleTimer)
    }
  }, [])

  return (
    <>
      {effects.map(({ id, effect, particles }) => (
        <div key={id} className={`fx fx--${effect}`} aria-hidden="true">
          {effect === 'fairy' && (
            <span className="fx__fairy">
              <span className="fx__wing" />
              <span className="fx__wing fx__wing--right" />
            </span>
          )}
          {effect === 'sweep' && <span className="fx__sweep" />}
          {particles.map((particle) => (
            <span
              key={particle.id}
              className={`fx__particle fx__particle--${particle.variant}`}
              style={{
                '--x': `${particle.x}%`,
                '--y': `${particle.y}px`,
                '--dx': `${particle.dx}px`,
                '--delay': `${particle.delay}s`,
                '--rotate': `${particle.rotate}deg`,
                '--scale': particle.scale,
              }}
            >
              <Particle effect={effect} index={particle.id} />
            </span>
          ))}
        </div>
      ))}

      {message && (
        <div className="secret-toast" role="status" key={message.key}>
          <span className="secret-toast__label">Secret trouvé</span>
          <p>{message.text}</p>
        </div>
      )}
    </>
  )
}

function Particle({ effect, index }) {
  if (effect === 'notes') return index % 2 ? '♫' : '♪'
  if (effect === 'rupees') {
    return (
      <svg viewBox="0 0 12 20">
        <path d="M6 0 12 5v10l-6 5-6-5V5Z" />
        <path d="M6 3 9 6v8l-3 3-3-3V6Z" opacity="0.45" fill="#fff" />
      </svg>
    )
  }
  if (effect === 'triforce') {
    return (
      <svg viewBox="0 0 24 21">
        <path d="M12 0 18 10.5H6ZM6 10.5 12 21H0ZM18 10.5 24 21H12Z" />
      </svg>
    )
  }
  if (effect === 'hearts') {
    return (
      <svg viewBox="0 0 20 18">
        <path d="M10 18S0 11.6 0 5.5A5 5 0 0 1 10 3a5 5 0 0 1 10 2.5C20 11.6 10 18 10 18Z" />
      </svg>
    )
  }
  return null
}

/** Nom dont les lettres sautillent au passage de la souris. */
export function WaveText({ text }) {
  const count = text.length
  return (
    <span className="wave" aria-label={text} style={{ '--n': count }}>
      {[...text].map((char, index) =>
        char === ' ' ? (
          <span key={index} aria-hidden="true">
            {'\u00a0'}
          </span>
        ) : (
          <span key={index} className="wave__letter" aria-hidden="true" style={{ '--i': index }}>
            {char}
          </span>
        ),
      )}
    </span>
  )
}

/** Monogramme (ou photo) : 5 clics rapides libèrent des cœurs. */
export function Monogram({ avatarUrl }) {
  const clicks = useRef([])

  const onClick = (event) => {
    const now = Date.now()
    clicks.current = [...clicks.current.filter((time) => now - time < 2000), now]
    if (clicks.current.length >= 5) {
      clicks.current = []
      const box = event.currentTarget.getBoundingClientRect()
      const origin = { x: ((box.left + box.width / 2) / window.innerWidth) * 100, y: box.top + box.height / 2 }
      revealSecret('Tu as trouvé un réceptacle de cœur ! Ta vie maximale augmente.', 'hearts', origin)
    }
  }

  return (
    <button type="button" className="monogram" onClick={onClick} aria-label="Monogramme">
      <img src={avatarUrl || '/icon-192.png'} alt="" />
    </button>
  )
}

/** Triforce minuscule : s'allume au survol, un clic déclenche une pluie de triangles. */
export function Triforce() {
  return (
    <button
      type="button"
      className="triforce"
      onClick={() => revealSecret('Courage, Sagesse et Force sont réunis.', 'triforce')}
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
