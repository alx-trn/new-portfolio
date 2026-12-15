import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import Icon from './Icon.jsx'

const LINKS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/projets', label: 'Projets' },
  { to: '/cv', label: 'CV' },
  { to: '/contact', label: 'Contact' },
]

export default function Header({ theme, onToggleTheme, brand }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const [first, ...rest] = (brand || 'Portfolio').split(' ')

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container site-header__inner">
        <Link to="/" className="site-header__brand">
          {first}
          {rest.length > 0 && <span> {rest.join(' ')}</span>}
          <span>.</span>
        </Link>

        <div className="site-header__actions">
          <nav className={`nav${open ? ' is-open' : ''}`} aria-label="Navigation principale">
            <button
              type="button"
              className="nav__toggle"
              aria-expanded={open}
              aria-controls="main-nav"
              onClick={() => setOpen((value) => !value)}
            >
              <Icon name={open ? 'close' : 'menu'} width="20" height="20" />
              <span className="visually-hidden">Menu</span>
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
          <button
            type="button"
            className="icon-button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'}
          >
            <Icon name={theme === 'light' ? 'moon' : 'sun'} />
          </button>
        </div>
      </div>
    </header>
  )
}
