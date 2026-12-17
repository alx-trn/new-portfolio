import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import Icon from './Icon.jsx'
import { Triforce } from './Secrets.jsx'
import { revealSecret } from './secret.js'

const LINKS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/projets', label: 'Projets' },
  { to: '/cv', label: 'CV' },
  { to: '/contact', label: 'Contact' },
]

export default function Header({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const themeClicks = useRef([])

  // Easter egg : 3 clics rapides sur le bouton de thème font tomber la lune
  const onThemeClick = () => {
    onToggleTheme()
    const now = Date.now()
    themeClicks.current = [...themeClicks.current.filter((time) => now - time < 1500), now]
    if (themeClicks.current.length >= 3) {
      themeClicks.current = []
      revealSecret('La lune tombe… Il ne te reste plus que 72 heures !', 'moon')
    }
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container site-header__inner">
        {/* La Triforce sert de point final à « Portfolio » (easter egg) */}
        <span className="site-header__brand-wrap">
          <Link to="/" className="site-header__brand">
            Portfolio
          </Link>
          <Triforce />
        </span>

        <nav className={`nav${open ? ' is-open' : ''}`} aria-label="Navigation principale">
          <button
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Fermer' : 'Menu'}
          </button>
          <ul className="nav__list" id="main-nav">
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className="nav__link" onClick={() => setOpen(false)}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__actions">
          <button
            type="button"
            className="icon-button"
            onClick={onThemeClick}
            title="Jouer le Chant du soleil"
            aria-label={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </div>
    </header>
  )
}
