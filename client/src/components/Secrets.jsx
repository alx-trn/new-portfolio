import { useEffect, useRef, useState } from 'react'
import { revealSecret, SECRET_EVENT, THEME_EVENT } from './secret.js'

// Petits clins d'œil à The Legend of Zelda, volontairement discrets.
// Ils ne se déclenchent que sous certaines conditions :
//  - commandes tapées : ↑ ↑ ↓ ↓ ← → ← → B A, ← ↑ → ← ↑ → (Berceuse de Zelda),
//    « zelda », « rubis », « ocarina », « tempete » (pluie), « soleil » (jour / nuit) ;
//  - survol prolongé d'un projet : Navi apparaît ; 10 clics sur « Portfolio »
//    dans le pied de page : les Cocottes débarquent ;
//  - survol : les lettres du nom sautillent, la Triforce s'allume, le masque s'anime ;
//  - clics : 5 clics rapides sur le nom, un clic sur la Triforce, 3 clics rapides
//    sur le bouton de thème (la lune tombe), double-clic sur une compétence ;
//  - défilement : arriver tout en bas de l'accueil réveille un Korok ;
//  - absence de clic : après 45 s sans aucun clic, une fée passe dire bonjour.

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']
// Berceuse de Zelda à l'ocarina : ← ↑ → ← ↑ →
const LULLABY = ['arrowleft', 'arrowup', 'arrowright', 'arrowleft', 'arrowup', 'arrowright']
const WORDS = {
  zelda: ['Un éclair d’épée traverse la page… Le héros est passé par ici.', 'sweep'],
  rubis: ['Une pluie de rubis ! Ta bourse déborde.', 'rupees'],
  ocarina: ['♪ Une mélodie d’ocarina résonne dans le portfolio…', 'notes'],
  tempete: ['♪ Le Chant des tempêtes… Il se met à pleuvoir sur le portfolio.', 'rain'],
}
const IDLE_DELAY = 45_000
const EFFECT_DURATION = 3200

const random = (min, max) => min + Math.random() * (max - min)
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Génère les particules d'un effet (positions et délais aléatoires). */
function makeParticles(effect, origin) {
  const count = { rupees: 26, notes: 16, triforce: 18, hearts: 12, sparkle: 10, rain: 70, cucco: 12 }[effect] ?? 0
  return Array.from({ length: count }, (_, index) => ({
    id: index,
    x: origin ? origin.x : random(2, 98),
    y: origin ? origin.y : 0,
    dx: random(-120, 120),
    delay: random(0, effect === 'hearts' || effect === 'sparkle' ? 0.1 : effect === 'rain' ? 2.2 : 1.2),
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
        setEffects((list) => [...list, { id, effect, origin, particles: makeParticles(effect, origin) }])
        setTimeout(() => setEffects((list) => list.filter((item) => item.id !== id)), EFFECT_DURATION + 1400)
      }
    }

    // Commandes tapées au clavier (hors champs de formulaire)
    let konami = 0
    let lullaby = 0
    let typed = ''
    const onKey = (event) => {
      if (event.target.closest?.('input, textarea, select, [contenteditable]')) return
      const key = event.key.toLowerCase()

      lullaby = key === LULLABY[lullaby] ? lullaby + 1 : key === LULLABY[0] ? 1 : 0
      if (lullaby === LULLABY.length) {
        lullaby = 0
        revealSecret('♪ La Berceuse de Zelda résonne… Une porte scellée s’ouvre quelque part.', 'notes')
        return
      }

      konami = key === KONAMI[konami] ? konami + 1 : key === KONAMI[0] ? 1 : 0
      if (konami === KONAMI.length) {
        konami = 0
        revealSecret('C’est dangereux d’y aller seul ! Prends cette fée avec toi.', 'fairy')
        return
      }

      if (key.length === 1) {
        typed = (typed + key).slice(-12)
        if (typed.endsWith('soleil')) {
          typed = ''
          window.dispatchEvent(new CustomEvent(THEME_EVENT))
          revealSecret('♪ Le Chant du soleil : le jour et la nuit s’échangent.', 'sweep')
          return
        }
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

    // Tout en bas de l'accueil, un Korok se cache (une fois par visite)
    const onScroll = () => {
      if (window.location.pathname !== '/' || sessionStorage.getItem('portfolio-korok')) return
      const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (bottom) {
        sessionStorage.setItem('portfolio-korok', '1')
        revealSecret('Yahaha ! Tu m’as trouvé ! Voici une graine de Korok.', 'korok')
      }
    }

    // Double-clic sur une compétence : « Tu as obtenu… »
    const onDoubleClick = (event) => {
      const skill = event.target.closest?.('.skills__group li')
      if (!skill) return
      const box = skill.getBoundingClientRect()
      const origin = { x: ((box.left + 30) / window.innerWidth) * 100, y: box.top + box.height / 2 }
      revealSecret(`Tu as obtenu : ${skill.textContent} ! Une compétence de plus dans ton inventaire.`, 'sparkle', origin)
    }

    window.addEventListener(SECRET_EVENT, show)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', armIdle)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('dblclick', onDoubleClick)
    return () => {
      window.removeEventListener(SECRET_EVENT, show)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', armIdle)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('dblclick', onDoubleClick)
      clearTimeout(toastTimer.current)
      clearTimeout(idleTimer)
    }
  }, [])

  return (
    <>
      {effects.map(({ id, effect, origin, particles }) => (
        <div key={id} className={`fx fx--${effect}`} aria-hidden="true">
          {effect === 'fairy' && (
            <span className="fx__fairy">
              <span className="fx__wing" />
              <span className="fx__wing fx__wing--right" />
            </span>
          )}
          {effect === 'sweep' && <span className="fx__sweep" />}
          {effect === 'navi' && (
            <span className="fx__navi" style={{ '--x': `${origin?.x ?? 50}%`, '--y': `${origin?.y ?? 200}px` }}>
              <span className="fx__wing" />
              <span className="fx__wing fx__wing--right" />
            </span>
          )}
          {effect === 'moon' && (
            <span className="fx__moon">
              <span />
              <span />
              <span />
            </span>
          )}
          {effect === 'korok' && (
            <span className="fx__korok">
              <svg viewBox="0 0 40 48">
                <path d="M20 2C9 10 6 22 12 30c3 4 13 4 16 0 6-8 3-20-8-28Z" fill="#5fae5b" />
                <path d="M20 6v24" stroke="#3a7d3a" strokeWidth="1.6" fill="none" />
                <path d="M20 30v16" stroke="#8a5a2b" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="16" cy="19" r="1.8" fill="#1f2a1a" />
                <circle cx="24" cy="19" r="1.8" fill="#1f2a1a" />
              </svg>
            </span>
          )}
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
  if (effect === 'sparkle') {
    return (
      <svg viewBox="0 0 20 20">
        <path d="M10 0 12.4 7.6 20 10 12.4 12.4 10 20 7.6 12.4 0 10 7.6 7.6Z" />
      </svg>
    )
  }
  if (effect === 'rain') return <span className="fx__drop" />
  if (effect === 'cucco') {
    return (
      <svg viewBox="0 0 32 28">
        <path d="M6 16c0-6 5-10 11-10 4 0 7 2 9 5l4-1-2 4c1 5-3 10-11 10C10 24 6 21 6 16Z" fill="#fff" stroke="#b9a99a" strokeWidth="1" />
        <path d="M25 8c0-2 1-4 3-4-1 1 0 2 1 2-1 1-2 2-4 2Z" fill="#e0412f" />
        <path d="M29 11l3 1-3 1Z" fill="#f2b51f" />
        <circle cx="26.5" cy="10.5" r="0.9" fill="#222" />
        <path d="M4 14l-3-3 4 1-2-4 4 3" fill="#fff" stroke="#b9a99a" strokeWidth="0.8" />
        <path d="M14 24v3M19 24v3" stroke="#f2b51f" strokeWidth="1.4" strokeLinecap="round" />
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

/** Halo violet et rose très doux qui suit la souris (statique sur écran tactile). */
export function Spotlight() {
  const ref = useRef(null)
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return undefined
    let frame = 0
    const move = (event) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        ref.current?.style.setProperty('--mx', `${event.clientX}px`)
        ref.current?.style.setProperty('--my', `${event.clientY}px`)
      })
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(frame)
    }
  }, [])
  return <div className="spotlight" ref={ref} aria-hidden="true" />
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
