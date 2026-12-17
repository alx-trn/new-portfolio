import { useRef } from 'react'
import Icon from './Icon.jsx'
import { CONTACT_EMAIL, SITE_NAME } from '../site.js'
import MajoraMask from './MajoraMask.jsx'
import { Triforce } from './Secrets.jsx'
import { revealSecret } from './secret.js'

const YEAR = new Date().getFullYear()

export default function Footer({ profile }) {
  const clicks = useRef([])

  // Easter egg : 10 clics rapides sur « Portfolio » et les Cocottes débarquent
  const onNameClick = () => {
    const now = Date.now()
    clicks.current = [...clicks.current.filter((time) => now - time < 5000), now]
    if (clicks.current.length >= 10) {
      clicks.current = []
      revealSecret('Tu as trop embêté les Cocottes… Elles se vengent !', 'cucco')
    }
  }

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__name" onClick={onNameClick}>
            Portfolio
          </p>
          <p className="site-footer__copy">
            © {YEAR} {profile?.fullName?.toLowerCase() || SITE_NAME} · React, Node.js &amp; MySQL
            <Triforce />
            <MajoraMask />
          </p>
        </div>
        <ul className="site-footer__links">
          {profile?.githubUrl && (
            <li>
              <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                <Icon name="github" /> GitHub
              </a>
            </li>
          )}
          {profile?.linkedinUrl && (
            <li>
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                <Icon name="linkedin" /> LinkedIn
              </a>
            </li>
          )}
          <li>
            <a href={`mailto:${CONTACT_EMAIL}`}>
              <Icon name="mail" /> E-mail
            </a>
          </li>
          <li>
            <button type="button" className="site-footer__top" onClick={() => window.scrollTo({ top: 0 })}>
              <Icon name="arrowUp" /> Haut de page
            </button>
          </li>
        </ul>
      </div>
    </footer>
  )
}
