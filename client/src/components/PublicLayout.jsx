import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { useApi } from '../hooks/useApi.js'
import { useFairySetting } from '../hooks/useFairySetting.js'
import Footer from './Footer.jsx'
import Header from './Header.jsx'
import Fairy from './zelda/Fairy.jsx'
import QuestProvider from './zelda/QuestProvider.jsx'

export const SITE_NAME = 'alex tiron'

export default function PublicLayout() {
  const portfolio = useApi('/portfolio')
  const fairy = useFairySetting()
  const { pathname } = useLocation()
  const name = portfolio.data?.profile.fullName?.toLowerCase() || SITE_NAME

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <QuestProvider>
    <div className="app">
      <div className="starfield" aria-hidden="true" />
      <div className="sun" aria-hidden="true" />
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Header name={name} />
      <main id="contenu" className="app__main">
        <Outlet context={portfolio} />
      </main>
      <Footer profile={portfolio.data?.profile} name={name} fairyOn={fairy.enabled} onToggleFairy={fairy.toggle} />
      {fairy.enabled && <Fairy />}
    </div>
    </QuestProvider>
  )
}
