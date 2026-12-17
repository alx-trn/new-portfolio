import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useApi } from '../hooks/useApi.js'
import { useTheme } from '../hooks/useTheme.js'
import Cursor from './Cursor.jsx'
import Footer from './Footer.jsx'
import Header from './Header.jsx'
import Secrets, { Spotlight } from './Secrets.jsx'
import { THEME_EVENT } from './secret.js'

export default function PublicLayout() {
  const { theme, toggle } = useTheme()
  const portfolio = useApi('/portfolio')
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Easter egg : taper « soleil » échange le jour et la nuit
  useEffect(() => {
    window.addEventListener(THEME_EVENT, toggle)
    return () => window.removeEventListener(THEME_EVENT, toggle)
  }, [toggle])

  return (
    <div className="app">
      <Spotlight />
      <div className="read-progress" aria-hidden="true" />
      <Cursor />
      {/* Rideau qui balaie l’écran à chaque changement de page */}
      <div className="page-curtain" key={`curtain-${pathname}`} aria-hidden="true" />
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Header theme={theme} onToggleTheme={toggle} />
      <main id="contenu" className="app__main">
        {/* La clé relance l'animation d'entrée à chaque changement de page. */}
        <div className="page-enter" key={pathname}>
          <Outlet context={portfolio} />
        </div>
      </main>
      <Footer profile={portfolio.data?.profile} />
      <Secrets />
    </div>
  )
}
