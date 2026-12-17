import { useEffect, useState } from 'react'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router'
import Icon from '../components/Icon.jsx'
import { Spotlight } from '../components/Secrets.jsx'
import { Loading } from '../components/States.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useApi } from '../hooks/useApi.js'
import { useTheme } from '../hooks/useTheme.js'

const LINKS = [
  { to: '/admin', label: 'Tableau de bord', end: true },
  { to: '/admin/projets', label: 'Projets' },
  { to: '/admin/categories', label: 'Catégories' },
  { to: '/admin/labels', label: 'Labels' },
  { to: '/admin/competences', label: 'Compétences' },
  { to: '/admin/images', label: 'Images' },
  { to: '/admin/messages', label: 'Messages', badge: 'messages' },
  { to: '/admin/profil', label: 'Profil & CV' },
]

export default function AdminLayout() {
  const { user, checking, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const dashboard = useApi(user ? '/admin/dashboard' : null)
  const { reload } = dashboard

  useEffect(() => {
    // Rafraîchit les compteurs (messages…) à chaque changement de page.
    if (user) reload()
  }, [location.pathname, user, reload])

  if (checking) return <Loading label="Vérification de la session…" />
  if (!user) return <Navigate to="/admin/connexion" replace state={{ from: location.pathname }} />

  const stats = dashboard.data?.stats

  return (
    <div className="admin">
      <Spotlight />
      <aside className="admin__sidebar">
        <div className="admin__brand">
          <span>
            <strong>Portfolio</strong>
            <small>Administration</small>
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="icon-button"
              onClick={toggle}
              aria-label={theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'}
            >
              <Icon name={theme === 'light' ? 'moon' : 'sun'} />
            </button>
            <button
              type="button"
              className="icon-button admin__menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="admin-nav"
              onClick={() => setMenuOpen((value) => !value)}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} />
              <span className="visually-hidden">Menu</span>
            </button>
          </div>
        </div>
        <nav id="admin-nav" className={`admin__nav${menuOpen ? ' is-open' : ''}`} aria-label="Administration">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} onClick={() => setMenuOpen(false)}>
              {link.label}
              {link.badge && stats?.[link.badge] > 0 && <span className="admin__badge">{stats[link.badge]}</span>}
            </NavLink>
          ))}
          <NavLink to="/" target="_blank">
            Voir le site ↗
          </NavLink>
          <button type="button" className="button button--ghost button--small" onClick={logout} style={{ marginTop: 12 }}>
            Se déconnecter
          </button>
        </nav>
        <div className="admin__footer">
          <span>Connecté : {user.email}</span>
        </div>
      </aside>
      <main className="admin__main">
        <Outlet context={dashboard} />
      </main>
    </div>
  )
}
