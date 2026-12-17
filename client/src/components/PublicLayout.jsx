import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useApi } from '../hooks/useApi.js'
import { useTheme } from '../hooks/useTheme.js'
import Footer from './Footer.jsx'
import Header from './Header.jsx'
import Secrets from './Secrets.jsx'

export default function PublicLayout() {
  const { theme, toggle } = useTheme()
  const portfolio = useApi('/portfolio')
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="app">
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Header theme={theme} onToggleTheme={toggle} name={portfolio.data?.profile.fullName} />
      <main id="contenu" className="app__main">
        <Outlet context={portfolio} />
      </main>
      <Footer profile={portfolio.data?.profile} />
      <Secrets />
    </div>
  )
}
