import { CONTACT_EMAIL, SITE_NAME } from '../site.js'
import { Triforce } from './Secrets.jsx'

const YEAR = new Date().getFullYear()

export default function Footer({ profile }) {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__name">Portfolio</p>
          <p className="site-footer__copy">
            © {YEAR} {profile?.fullName?.toLowerCase() || SITE_NAME} · React, Node.js &amp; MySQL
            <Triforce />
          </p>
        </div>
        <ul className="site-footer__links">
          {profile?.githubUrl && (
            <li>
              <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
          )}
          {profile?.linkedinUrl && (
            <li>
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
          )}
          <li>
            <a href={`mailto:${CONTACT_EMAIL}`}>E-mail</a>
          </li>
          <li>
            <button type="button" className="site-footer__top" onClick={() => window.scrollTo({ top: 0 })}>
              Haut de page ↑
            </button>
          </li>
        </ul>
      </div>
    </footer>
  )
}
