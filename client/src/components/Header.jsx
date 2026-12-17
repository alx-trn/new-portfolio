import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import Icon from './Icon.jsx'

const LINKS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/projets', label: 'Projets' },
  { to: '/cv', label: 'CV' },
  { to: '/contact', label: 'Contact' },
]

export default function Header({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container site-header__inner">
        <Link to="/" className="site-header__brand">
          Portfolio
        </Link>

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
            onClick={onToggleTheme}
            title="Jouer le Chant du soleil"
            aria-label={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <Link to="/admin" className="admin-link" title="Modifier le contenu du portfolio">
            <Icon name="lock" />
            <span>Admin</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
